import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { QueryClient } from '@tanstack/react-query';
import ts from 'typescript';

const keysSource = await readFile(
  new URL('../src/features/roommates/hooks/roommateKeys.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/roommates/utils/validation.ts', import.meta.url),
  'utf8'
);
const listHookSource = await readFile(
  new URL('../src/features/roommates/hooks/useRoommates.ts', import.meta.url),
  'utf8'
);
const mutHookSource = await readFile(
  new URL('../src/features/roommates/hooks/useSendRoommateConnection.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const { roommateKeys } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(keysSource)).toString('base64')
);
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(validationSource)).toString('base64')
);

// 1. User-scoped cache key isolation
assert.deepEqual(roommateKeys.user('u-1'), ['roommates', 'u-1']);
assert.notDeepEqual(
  roommateKeys.list('u-1', { page: 1 }),
  roommateKeys.list('u-2', { page: 1 })
);

// 2. Test useRoommates auth gate, signal forwarding, placeholderData user isolation & 401 logout
const runUseRoommates = (authState, params, queryState = {}, accessToken = null, onGetRoommates = async () => ({})) => {
  let capturedOpts = null;
  let capturedEffect = null;

  let code = transpile(listHookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useEffect, useMemo } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useQuery } = dependencies.rq;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
      'const { useAuth } = dependencies.auth;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
      'const { tokenStorage } = dependencies.tokenStorage;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/roommatesApi['"];?/,
      'const { roommatesApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { normalizeRoommateQueryParams, shouldRetryRoommatesQuery } = dependencies.validation;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]\.\/roommateKeys['"];?/,
      'const { roommateKeys } = dependencies.keys;'
    )
    .replace('export function useRoommates', 'function useRoommates')
    .concat('\nreturn useRoommates;');

  const hook = new Function('dependencies', code)({
    react: {
      useEffect: (fn) => {
        capturedEffect = fn;
      },
      useMemo: (fn) => fn(),
    },
    rq: {
      useQuery: (opts) => {
        capturedOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
    },
    auth: { useAuth: () => authState },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { roommatesApi: { getRoommates: onGetRoommates } },
    validation: validationModule,
    keys: { roommateKeys },
  });

  hook(params);
  if (capturedEffect) capturedEffect();
  return { capturedOpts };
};

let forwardedSignal = null;
const signalHook = runUseRoommates(
  { user: { id: 'u-1' }, isAuthenticated: true, logout: () => {} },
  {},
  {},
  'tok',
  async (_params, _userId, signal) => {
    forwardedSignal = signal;
    return {};
  }
);
const ac = new AbortController();
await signalHook.capturedOpts.queryFn({ signal: ac.signal });
assert.equal(forwardedSignal, ac.signal);

const unauthed = runUseRoommates({ user: { id: 'u-1' }, isAuthenticated: false, logout: () => {} }, {});
assert.equal(unauthed.capturedOpts.enabled, false);

let logoutCount = 0;
const authed401 = runUseRoommates(
  {
    user: { id: 'u-1' },
    isAuthenticated: true,
    logout: () => {
      logoutCount += 1;
    },
  },
  {},
  { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
  null
);
assert.equal(authed401.capturedOpts.enabled, true);
assert.equal(logoutCount, 1);

const prevData = { items: [], page: 1, limit: 10, total: 0 };
assert.equal(
  authed401.capturedOpts.placeholderData(prevData, { queryKey: ['roommates', 'u-2'] }),
  undefined
);
assert.equal(
  authed401.capturedOpts.placeholderData(prevData, { queryKey: ['roommates', 'u-1'] }),
  prevData
);

// 3. Test useSendRoommateConnection cache update & invalidation
const client = new QueryClient();
const listKeyUser1 = roommateKeys.list('u-1', { page: 1 });
const listKeyUser2 = roommateKeys.list('u-2', { page: 1 });
const detailKeyUser1 = roommateKeys.detail('u-1', 'rm-01');
const detailKeyUser2 = roommateKeys.detail('u-2', 'rm-01');
client.setQueryData(detailKeyUser1, { candidate: { id: 'rm-01', connectionSent: false } });
client.setQueryData(detailKeyUser2, { candidate: { id: 'rm-01', connectionSent: false } });
client.setQueryData(listKeyUser1, {
  items: [{ id: 'rm-01', connectionSent: false }, { id: 'rm-02', connectionSent: false }],
  page: 1,
  limit: 10,
  total: 2,
});
client.setQueryData(listKeyUser2, {
  items: [{ id: 'rm-01', connectionSent: false }],
  page: 1,
  limit: 10,
  total: 1,
});

const invalidated = [];
const origInvalidate = client.invalidateQueries.bind(client);
client.invalidateQueries = (opts) => {
  invalidated.push(opts?.queryKey);
  return origInvalidate(opts);
};

let mutCode = transpile(mutHookSource)
  .replace(
    /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
    'const { useMutation, useQueryClient } = dependencies.rq;'
  )
  .replace(
    /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
    'const { useAuth } = dependencies.auth;'
  )
  .replace(
    /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
    'const { tokenStorage } = dependencies.tokenStorage;'
  )
  .replace(
    /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/roommatesApi['"];?/,
    'const { roommatesApi } = dependencies.api;'
  )
  .replace(
    /import\s+\{[^}]*\}\s+from\s+['"]\.\/roommateKeys['"];?/,
    'const { roommateKeys } = dependencies.keys;'
  )
  .replace('export function useSendRoommateConnection', 'function useSendRoommateConnection')
  .concat('\nreturn useSendRoommateConnection;');

const mutHook = new Function('dependencies', mutCode)({
  rq: { useMutation: (opts) => opts, useQueryClient: () => client },
  auth: { useAuth: () => ({ user: { id: 'u-1' }, logout: () => {} }) },
  tokenStorage: { tokenStorage: { getAccessToken: () => null } },
  api: { roommatesApi: { sendConnection: async () => ({}) } },
  keys: { roommateKeys },
});

const mutOpts = mutHook();
mutOpts.onSuccess({ candidateId: 'rm-01', connectionSent: true, sentAt: 'now' }, 'rm-01');
assert.equal(client.getQueryData(listKeyUser1).items[0].connectionSent, true);
assert.equal(client.getQueryData(listKeyUser1).items[1].connectionSent, false);
assert.equal(client.getQueryData(listKeyUser2).items[0].connectionSent, false);
assert.equal(client.getQueryData(detailKeyUser1).candidate.connectionSent, true);
assert.equal(client.getQueryData(detailKeyUser2).candidate.connectionSent, false);
assert.deepEqual(invalidated[0], ['roommates', 'u-1', 'list']);
assert.deepEqual(invalidated[1], detailKeyUser1);

// 4. Test useRoommateDetail & useInviteToRoommateGroup
const detailHookSource = await readFile(
  new URL('../src/features/roommates/hooks/useRoommateDetail.ts', import.meta.url),
  'utf8'
);

function loadDetailHooks({
  authState = { user: { id: 'u-1' }, isAuthenticated: true, logout: () => {} },
  accessToken = null,
  queryState = {},
  getRoommateDetailImpl = async () => null,
  inviteImpl = async () => {},
} = {}) {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const effects = [];

  const detailCode = transpile(detailHookSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]react['"];?/, 'const { useEffect } = dependencies.react;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/, 'const { useMutation, useQuery, useQueryClient } = dependencies.rq;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/, 'const { useAuth } = dependencies.auth;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/, 'const { tokenStorage } = dependencies.tokenStorage;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/roommatesApi['"];?/, 'const { roommatesApi } = dependencies.api;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/utils\/validation['"];?/, 'const { shouldRetryRoommatesQuery } = dependencies.validation;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/roommateKeys['"];?/, 'const { roommateKeys } = dependencies.keys;')
    .replace('export function useRoommateDetail', 'function useRoommateDetail')
    .replace('export function useInviteToRoommateGroup', 'function useInviteToRoommateGroup')
    .concat('\nreturn { useRoommateDetail, useInviteToRoommateGroup };');

  const hooks = new Function('dependencies', detailCode)({
    react: { useEffect: (fn) => effects.push(fn) },
    rq: {
      useQueryClient: () => client,
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return opts;
      },
    },
    auth: { useAuth: () => authState },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { roommatesApi: { getRoommateDetail: getRoommateDetailImpl, inviteToRoommateGroup: inviteImpl } },
    validation: validationModule,
    keys: { roommateKeys },
  });

  return {
    hooks,
    getQueryOpts: () => capturedQueryOpts,
    getMutationOpts: () => capturedMutationOpts,
    flushEffects: () => effects.forEach((fn) => fn()),
  };
}

let detailSignal = null;
const detailRun = loadDetailHooks({
  getRoommateDetailImpl: async (_id, _userId, signal) => {
    detailSignal = signal;
    return null;
  },
});
detailRun.hooks.useRoommateDetail('rm-09');
assert.equal(detailRun.getQueryOpts().enabled, true);
assert.equal(detailRun.getQueryOpts().retry, validationModule.shouldRetryRoommatesQuery);
const detailAc = new AbortController();
await detailRun.getQueryOpts().queryFn({ signal: detailAc.signal });
assert.equal(detailSignal, detailAc.signal);

let detailLogoutCount = 0;
const detail401 = loadDetailHooks({
  authState: { user: { id: 'u-1' }, isAuthenticated: true, logout: () => { detailLogoutCount += 1; } },
  queryState: { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
});
detail401.hooks.useRoommateDetail('rm-09');
detail401.flushEffects();
assert.equal(detailLogoutCount, 1);

const inviteRun = loadDetailHooks({
  authState: { user: { id: 'u-1' }, isAuthenticated: true, logout: () => { detailLogoutCount += 1; } },
});
inviteRun.hooks.useInviteToRoommateGroup();
inviteRun.getMutationOpts().onError(Object.assign(new Error('401'), { statusCode: 401 }));
assert.equal(detailLogoutCount, 2);

// 5. Test useRoommateProfile & useSaveRoommateProfile
const profileHookSource = await readFile(
  new URL('../src/features/roommates/hooks/useRoommateProfile.ts', import.meta.url),
  'utf8'
);

function loadProfileHooks({
  authState = { user: { id: 'u-1' }, isAuthenticated: true, logout: () => {} },
  accessToken = null,
  queryState = {},
  getProfileImpl = async () => null,
  saveProfileImpl = async (_userId, p) => p,
} = {}) {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const effects = [];

  const profileCode = transpile(profileHookSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]react['"];?/, 'const { useEffect } = dependencies.react;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/, 'const { useMutation, useQuery, useQueryClient } = dependencies.rq;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/, 'const { useAuth } = dependencies.auth;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/, 'const { tokenStorage } = dependencies.tokenStorage;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/roommateProfileApi['"];?/, 'const { roommateProfileApi } = dependencies.api;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/utils\/validation['"];?/, 'const { shouldRetryRoommatesQuery } = dependencies.validation;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/roommateKeys['"];?/, 'const { roommateKeys } = dependencies.keys;')
    .replace('export function useRoommateProfile', 'function useRoommateProfile')
    .replace('export function useSaveRoommateProfile', 'function useSaveRoommateProfile')
    .concat('\nreturn { useRoommateProfile, useSaveRoommateProfile };');

  const hooks = new Function('dependencies', profileCode)({
    react: { useEffect: (fn) => effects.push(fn) },
    rq: {
      useQueryClient: () => client,
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return opts;
      },
    },
    auth: { useAuth: () => authState },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { roommateProfileApi: { get: getProfileImpl, save: saveProfileImpl } },
    validation: validationModule,
    keys: { roommateKeys },
  });

  return {
    hooks,
    getQueryOpts: () => capturedQueryOpts,
    getMutationOpts: () => capturedMutationOpts,
    flushEffects: () => effects.forEach((fn) => fn()),
  };
}

let profileSignal = null;
const profileRun = loadProfileHooks({
  getProfileImpl: async (_userId, signal) => {
    profileSignal = signal;
    return null;
  },
});
profileRun.hooks.useRoommateProfile();
assert.deepEqual(profileRun.getQueryOpts().queryKey, roommateKeys.profile('u-1'));
assert.equal(profileRun.getQueryOpts().enabled, true);
assert.equal(profileRun.getQueryOpts().retry, validationModule.shouldRetryRoommatesQuery);
const profileAc = new AbortController();
await profileRun.getQueryOpts().queryFn({ signal: profileAc.signal });
assert.equal(profileSignal, profileAc.signal);

let profileLogoutCount = 0;
const profile401 = loadProfileHooks({
  authState: { user: { id: 'u-1' }, isAuthenticated: true, logout: () => { profileLogoutCount += 1; } },
  queryState: { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
});
profile401.hooks.useRoommateProfile();
profile401.flushEffects();
assert.equal(profileLogoutCount, 1);

const saveRun = loadProfileHooks({
  authState: { user: { id: 'u-1' }, isAuthenticated: true, logout: () => { profileLogoutCount += 1; } },
});
saveRun.hooks.useSaveRoommateProfile();
const savedSample = { isMatchingEnabled: true, roomStatus: 'LOOKING' };
saveRun.getMutationOpts().onSuccess(savedSample);
assert.deepEqual(client.getQueryData(roommateKeys.profile('u-1')), savedSample);
assert.deepEqual(invalidated.at(-1), ['roommates', 'u-1', 'list']);
saveRun.getMutationOpts().onError(Object.assign(new Error('401'), { statusCode: 401 }));
assert.equal(profileLogoutCount, 2);

// 6. Test useRoommateGroup
const groupHookSource = await readFile(
  new URL('../src/features/roommates/hooks/useRoommateGroup.ts', import.meta.url),
  'utf8'
);

function loadGroupHook({
  authState = { user: { id: 'u-1', name: 'A' }, isAuthenticated: true, logout: () => {} },
  accessToken = null,
  queryState = {},
  isMock = true,
  getImpl = async () => null,
  submitImpl = async () => ({ code: 'RM-GRP-105' }),
} = {}) {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const effects = [];

  const groupCode = transpile(groupHookSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]react['"];?/, 'const { useEffect } = dependencies.react;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/, 'const { useMutation, useQuery, useQueryClient } = dependencies.rq;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/, 'const { useAuth } = dependencies.auth;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/, 'const { tokenStorage } = dependencies.tokenStorage;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/roommateGroupApi['"];?/, 'const { roommateGroupApi } = dependencies.api;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/services\/roommateGroupMock['"];?/, 'const { getMockGroupStorageKey } = dependencies.mock;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/utils\/validation['"];?/, 'const { shouldRetryRoommatesQuery } = dependencies.validation;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/roommateKeys['"];?/, 'const { roommateKeys } = dependencies.keys;')
    .replace('export function useRoommateGroup', 'function useRoommateGroup')
    .concat('\nreturn useRoommateGroup;');

  const hook = new Function('dependencies', groupCode)({
    react: { useEffect: (fn) => effects.push(fn) },
    rq: {
      useQueryClient: () => client,
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return opts;
      },
    },
    auth: { useAuth: () => authState },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { roommateGroupApi: { isMock, get: getImpl, submit: submitImpl } },
    mock: { getMockGroupStorageKey: (mode, uid) => `k:${mode}:${uid}` },
    validation: validationModule,
    keys: { roommateKeys },
  });

  const prevWindow = globalThis.window;
  globalThis.window = { addEventListener: () => {}, removeEventListener: () => {} };
  try {
    hook('account');
    effects.forEach((fn) => fn());
  } finally {
    globalThis.window = prevWindow;
  }
  return { getQueryOpts: () => capturedQueryOpts, getMutationOpts: () => capturedMutationOpts };
}

let groupSignal = null;
const groupRun = loadGroupHook({
  getImpl: async (_mode, _actor, signal) => {
    groupSignal = signal;
    return null;
  },
});
assert.deepEqual(groupRun.getQueryOpts().queryKey, roommateKeys.group('u-1', 'account'));
assert.equal(groupRun.getQueryOpts().enabled, true);
assert.equal(groupRun.getQueryOpts().retry, validationModule.shouldRetryRoommatesQuery);
const groupAc = new AbortController();
await groupRun.getQueryOpts().queryFn({ signal: groupAc.signal });
assert.equal(groupSignal, groupAc.signal);

let groupLogoutCount = 0;
const group401 = loadGroupHook({
  authState: { user: { id: 'u-1', name: 'A' }, isAuthenticated: true, logout: () => { groupLogoutCount += 1; } },
  queryState: { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
});
assert.equal(groupLogoutCount, 1);
group401.getMutationOpts().onError(Object.assign(new Error('401'), { statusCode: 401 }));
assert.equal(groupLogoutCount, 2);

client.clear();
console.log('[PASS] Roommates hooks regression tests passed.');
