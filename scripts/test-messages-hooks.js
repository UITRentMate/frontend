import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const keysSource = await readFile(
  new URL('../src/api/messageKeys.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/utils/messageValidation.ts', import.meta.url),
  'utf8'
);
const unreadHookSource = await readFile(
  new URL('../src/hooks/useUnreadMessagesCount.ts', import.meta.url),
  'utf8'
);
const listHookSource = await readFile(
  new URL('../src/features/messages/hooks/useMessages.ts', import.meta.url),
  'utf8'
);
const detailHookSource = await readFile(
  new URL('../src/features/messages/hooks/useMessageDetail.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const keysModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(keysSource)).toString('base64')
);
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(validationSource)).toString('base64')
);

const { messageKeys } = keysModule;

// 1. User-scoped cache key isolation
assert.deepEqual(messageKeys.user('user-1'), ['messages', 'user-1']);
assert.notDeepEqual(messageKeys.unreadSummary('user-1'), messageKeys.unreadSummary('user-2'));
assert.notDeepEqual(
  messageKeys.list('user-1', { page: 1, limit: 10, category: 'ALL', search: '' }),
  messageKeys.list('user-2', { page: 1, limit: 10, category: 'ALL', search: '' })
);

// 2. Test useUnreadMessagesCount hook behavior + 401 logout effect
const runUnreadHook = (authState, queryState = {}, accessToken = null) => {
  let capturedOpts = null;
  let capturedEffect = null;

  let code = transpile(unreadHookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useEffect } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useQuery } = dependencies.rq;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messageKeys['"];?/,
      'const { messageKeys } = dependencies.keys;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messagesApi['"];?/,
      'const { messagesApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
      'const { useAuth } = dependencies.auth;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/messageValidation['"];?/,
      'const { MAX_MESSAGES_PAGE_SIZE, computeTotalUnreadCount, normalizeNonNegativeInt, shouldRetryMessagesQuery } = dependencies.validation;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
      'const { tokenStorage } = dependencies.tokenStorage;'
    )
    .replace('export function useUnreadMessagesCount', 'function useUnreadMessagesCount')
    .concat('\nreturn useUnreadMessagesCount;');

  const hook = new Function('dependencies', code)({
    react: {
      useEffect: (fn) => {
        capturedEffect = fn;
      },
    },
    rq: {
      useQuery: (opts) => {
        capturedOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
    },
    keys: { messageKeys },
    api: { messagesApi: { getMessages: async () => ({}) } },
    auth: { useAuth: () => authState },
    validation: validationModule,
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
  });

  hook();
  if (capturedEffect) capturedEffect();
  return { capturedOpts };
};

const unauthed = runUnreadHook({ user: null, isAuthenticated: false, logout: () => {} });
assert.equal(unauthed.capturedOpts.enabled, false);
assert.deepEqual(unauthed.capturedOpts.queryKey, ['messages', 'anonymous', 'unread-summary']);

let unreadLogoutCalls = 0;
const authed = runUnreadHook(
  {
    user: { id: 'tenant-42' },
    isAuthenticated: true,
    logout: () => {
      unreadLogoutCalls += 1;
    },
  },
  { isError: true, error: Object.assign(new Error('expired'), { statusCode: 401 }) },
  null
);
assert.equal(authed.capturedOpts.enabled, true);
assert.equal(unreadLogoutCalls, 1);
assert.deepEqual(authed.capturedOpts.queryKey, ['messages', 'tenant-42', 'unread-summary']);
assert.equal(
  authed.capturedOpts.select({
    items: [{ unreadCount: 2 }, { unreadCount: 1 }],
    page: 1,
    limit: 10,
    total: 2,
    totalUnreadCount: -5,
  }),
  3
);
assert.equal(
  authed.capturedOpts.select({
    items: [{ unreadCount: 2 }],
    page: 1,
    limit: 10,
    total: 1,
    totalUnreadCount: 7,
  }),
  7
);

// Do not logout on 500 or when token still exists
let skippedLogoutCalls = 0;
runUnreadHook(
  {
    user: { id: 'tenant-42' },
    isAuthenticated: true,
    logout: () => {
      skippedLogoutCalls += 1;
    },
  },
  { isError: true, error: Object.assign(new Error('server'), { statusCode: 500 }) },
  null
);
runUnreadHook(
  {
    user: { id: 'tenant-42' },
    isAuthenticated: true,
    logout: () => {
      skippedLogoutCalls += 1;
    },
  },
  { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
  'still-present-token'
);
assert.equal(skippedLogoutCalls, 0);

// 3. Test useMessages hook behavior
const runUseMessagesHook = (authState, params, queryStates, accessToken = null) => {
  let callIndex = 0;
  const capturedQueries = [];
  const capturedEffects = [];

  let code = transpile(listHookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useCallback, useEffect, useMemo } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useQuery } = dependencies.rq;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messageKeys['"];?/,
      'const { messageKeys } = dependencies.keys;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messagesApi['"];?/,
      'const { messagesApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
      'const { useAuth } = dependencies.auth;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]@\/utils\/messageValidation['"];?/,
      'const { MAX_MESSAGES_PAGE_SIZE, computeMessageCategoryCounts, computeTotalUnreadCount, normalizeCategoryCounts, normalizeMessageQueryParams, normalizeNonNegativeInt, shouldRetryMessagesQuery } = dependencies.validation;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
      'const { tokenStorage } = dependencies.tokenStorage;'
    )
    .replace('export function useMessages', 'function useMessages')
    .concat('\nreturn useMessages;');

  const hookFn = new Function('dependencies', code)({
    react: {
      useCallback: (fn) => fn,
      useEffect: (fn) => {
        capturedEffects.push(fn);
      },
      useMemo: (fn) => fn(),
    },
    rq: {
      useQuery: (opts) => {
        capturedQueries.push(opts);
        const state = queryStates[callIndex] ?? {};
        callIndex += 1;
        return {
          data: undefined,
          isLoading: false,
          isFetching: false,
          isError: false,
          isPlaceholderData: false,
          error: null,
          refetch: async () => ({}),
          ...state,
        };
      },
    },
    keys: { messageKeys },
    api: { messagesApi: { getMessages: async () => ({}) } },
    auth: { useAuth: () => authState },
    validation: validationModule,
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
  });

  const result = hookFn(params);
  for (const fn of capturedEffects) {
    fn();
  }
  return { result, capturedQueries };
};

// Case A: search === '' on filtered tab reuses unreadSummaryQuery (no duplicate search-summary query)
let refetchCalls = [];
const resolvedNoSearch = runUseMessagesHook(
  { user: { id: 'tenant-1' }, isAuthenticated: true, logout: () => {} },
  { page: 1, limit: 10, category: 'ROOM_TOUR', search: '' },
  [
    {
      data: {
        items: [{ id: '2', category: 'ROOM_TOUR', unreadCount: 0 }],
        page: 1,
        limit: 10,
        total: 1,
      },
      refetch: async () => {
        refetchCalls.push('list');
        return 'list-ok';
      },
    },
    { data: undefined },
    {
      data: {
        items: [
          { id: '1', category: 'ROOM_RENTAL', unreadCount: 2 },
          { id: '2', category: 'ROOM_TOUR', unreadCount: 0 },
        ],
        page: 1,
        limit: 100,
        total: 2,
      },
      refetch: async () => {
        refetchCalls.push('unread');
        return 'unread-ok';
      },
    },
  ]
);

assert.equal(resolvedNoSearch.capturedQueries[0].enabled, true);
assert.equal(resolvedNoSearch.capturedQueries[1].enabled, false);
assert.equal(resolvedNoSearch.capturedQueries[2].enabled, true);
assert.equal(resolvedNoSearch.result.data.categoryCountsReady, true);
assert.deepEqual(resolvedNoSearch.result.data.categoryCounts, {
  ALL: 2,
  ROOM_RENTAL: 1,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.equal(resolvedNoSearch.result.data.totalUnreadCount, 2);
const refetchResult = await resolvedNoSearch.result.refetch();
assert.equal(refetchResult, 'list-ok');
assert.deepEqual(refetchCalls, ['list', 'unread']);

// Case B: placeholderData during tab switch with search does not misattribute stale total
const stalePlaceholder = runUseMessagesHook(
  { user: { id: 'tenant-1' }, isAuthenticated: true, logout: () => {} },
  { page: 1, limit: 10, category: 'ROOM_TOUR', search: 'AG-302' },
  [
    {
      isPlaceholderData: true,
      data: {
        items: [{ id: '1', category: 'ROOM_RENTAL', unreadCount: 1 }],
        page: 1,
        limit: 10,
        total: 15,
      },
    },
    { data: undefined, isFetching: true, isError: false },
    { data: { items: [], totalUnreadCount: 4 }, isFetching: false, isError: false },
  ]
);
assert.equal(stalePlaceholder.capturedQueries[1].enabled, true);
assert.equal(stalePlaceholder.result.data.categoryCountsReady, false);
assert.deepEqual(stalePlaceholder.result.data.categoryCounts, {});

// Case C: truncated summary (> 100 total without server categoryCounts) avoids capped partial counts
const truncatedSummary = runUseMessagesHook(
  { user: { id: 'tenant-1' }, isAuthenticated: true, logout: () => {} },
  { page: 1, limit: 10, category: 'ALL', search: 'Phòng' },
  [
    {
      data: {
        items: Array.from({ length: 10 }, (_, idx) => ({
          id: `t-${idx}`,
          category: 'ROOM_RENTAL',
          unreadCount: 0,
        })),
        page: 1,
        limit: 10,
        total: 120,
      },
    },
    {
      data: {
        items: Array.from({ length: 100 }, (_, idx) => ({
          id: `s-${idx}`,
          category: 'ROOM_RENTAL',
          unreadCount: 0,
        })),
        page: 1,
        limit: 100,
        total: 120,
      },
    },
    { data: undefined, isError: true },
  ]
);
assert.equal(truncatedSummary.result.data.categoryCountsReady, false);
assert.deepEqual(truncatedSummary.result.data.categoryCounts, { ALL: 120 });
assert.equal(truncatedSummary.result.isSummaryError, true);

// Case D: placeholderData user-scoping and 401 logout in useMessages
let messagesLogoutCalls = 0;
const unauthorizedList = runUseMessagesHook(
  {
    user: { id: 'tenant-1' },
    isAuthenticated: true,
    logout: () => {
      messagesLogoutCalls += 1;
    },
  },
  { page: 1, limit: 10, category: 'ALL', search: '' },
  [
    { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
    {},
    {},
  ],
  null
);
assert.equal(messagesLogoutCalls, 1);
const prevData = { items: [], page: 1, limit: 10, total: 0 };
assert.equal(
  unauthorizedList.capturedQueries[0].placeholderData(prevData, {
    queryKey: ['messages', 'tenant-2'],
  }),
  undefined
);
assert.equal(
  unauthorizedList.capturedQueries[0].placeholderData(prevData, {
    queryKey: ['messages', 'tenant-1'],
  }),
  prevData
);

// 4. Test useMessageDetail hook behavior
const runUseMessageDetailHook = (
  authState,
  id,
  { detailState = {}, sendState = {}, mutatingCount = 0, accessToken = null, initialDetailCache = null } = {}
) => {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const capturedEffects = [];
  const cancelledKeys = [];
  const invalidatedKeys = [];
  let cachedDetail = initialDetailCache;

  let code = transpile(detailHookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useEffect } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useIsMutating, useMutation, useQuery, useQueryClient } = dependencies.rq;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messageKeys['"];?/,
      'const { messageKeys } = dependencies.keys;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/api\/messagesApi['"];?/,
      'const { messagesApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
      'const { useAuth } = dependencies.auth;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/messageValidation['"];?/,
      'const { shouldRetryMessagesQuery } = dependencies.validation;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
      'const { tokenStorage } = dependencies.tokenStorage;'
    )
    .replace('export function useMessageDetail', 'function useMessageDetail')
    .concat('\nreturn useMessageDetail;');

  const hookFn = new Function('dependencies', code)({
    react: {
      useEffect: (fn) => {
        capturedEffects.push(fn);
      },
    },
    rq: {
      useIsMutating: () => mutatingCount,
      useQueryClient: () => ({
        cancelQueries: async (arg) => {
          cancelledKeys.push(arg);
        },
        setQueryData: (_key, updater) => {
          cachedDetail = updater(cachedDetail);
        },
        invalidateQueries: async (arg) => {
          invalidatedKeys.push(arg);
        },
      }),
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isLoading: false, isError: false, error: null, ...detailState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return { isError: false, error: null, ...sendState };
      },
    },
    keys: { messageKeys },
    api: {
      messagesApi: {
        getMessageDetail: async () => ({}),
        sendMessage: async () => ({}),
      },
    },
    auth: { useAuth: () => authState },
    validation: validationModule,
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
  });

  const result = hookFn(id);
  for (const fn of capturedEffects) {
    fn();
  }
  return {
    result,
    capturedQueryOpts,
    capturedMutationOpts,
    cancelledKeys,
    invalidatedKeys,
    getCachedDetail: () => cachedDetail,
  };
};

const disabledDetail = runUseMessageDetailHook(
  { user: { id: 'tenant-1' }, isAuthenticated: true, logout: () => {} },
  ''
);
assert.equal(disabledDetail.capturedQueryOpts.enabled, false);

let detailLogoutCalls = 0;
const activeDetail = runUseMessageDetailHook(
  {
    user: { id: 'tenant-1' },
    isAuthenticated: true,
    logout: () => {
      detailLogoutCalls += 1;
    },
  },
  'thread-1',
  {
    mutatingCount: 1,
    detailState: { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
    initialDetailCache: {
      conversation: { id: 'thread-1' },
      messages: [{ id: 'm1', direction: 'incoming', text: 'Hi', sentAt: '2027-03-12T10:00:00+07:00' }],
    },
  }
);
assert.equal(activeDetail.capturedQueryOpts.enabled, true);
assert.equal(activeDetail.result.isSending, true);
assert.equal(detailLogoutCalls, 1);

const newMsg = { id: 'm2', direction: 'outgoing', text: 'Hello', sentAt: '2027-03-12T10:01:00+07:00' };
await activeDetail.capturedMutationOpts.onSuccess(newMsg, {
  conversationId: 'thread-1',
  payload: { text: 'Hello' },
});
assert.equal(activeDetail.getCachedDetail().messages.length, 2);
// Calling onSuccess with duplicate message ID does not duplicate entry
await activeDetail.capturedMutationOpts.onSuccess(newMsg, {
  conversationId: 'thread-1',
  payload: { text: 'Hello' },
});
assert.equal(activeDetail.getCachedDetail().messages.length, 2);
assert.equal(activeDetail.cancelledKeys.length, 2);
assert.equal(activeDetail.invalidatedKeys.length, 6);

console.log('[PASS] Messages hooks regression tests passed.');
