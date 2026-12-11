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

// 2. Test useRoommates auth gate, placeholderData user isolation & 401 logout
const runUseRoommates = (authState, params, queryState = {}, accessToken = null) => {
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
    api: { roommatesApi: { getRoommates: async () => ({}) } },
    validation: validationModule,
    keys: { roommateKeys },
  });

  hook(params);
  if (capturedEffect) capturedEffect();
  return { capturedOpts };
};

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

client.clear();
console.log('[PASS] Roommates hooks regression tests passed.');
