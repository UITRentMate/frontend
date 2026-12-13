import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const [keysSource, constantsSource, unreadHookSource, featureHooksSource, validationSource] = await Promise.all([
  readFile(new URL('../src/api/notificationKeys.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/notifications/constants.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/hooks/useUnreadNotificationsCount.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/notifications/hooks/useNotifications.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/utils/notificationValidation.ts', import.meta.url), 'utf8'),
]);

const { notificationKeys } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(keysSource)).toString('base64')
);
const { NOTIFICATIONS_SEARCH_LIMIT, NOTIFICATION_STYLES } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(constantsSource)).toString('base64')
);
const validationCode = transpile(validationSource)
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { isValidNonNegativeInt, assertValidUnreadCount, getErrorStatusCode, shouldRetryNotificationsQuery };');
const validation = new Function(validationCode)();

// 1. User-scoped cache keys
assert.deepEqual(notificationKeys.unread('u-1'), ['notifications', 'u-1', 'unread']);
assert.notDeepEqual(notificationKeys.unread('u-1'), notificationKeys.unread('u-2'));
assert.deepEqual(notificationKeys.list('u-1', { page: 2, limit: 10 }), ['notifications', 'u-1', 'list', { page: 2, limit: 10 }]);

// 2. Test useUnreadNotificationsCount
function loadUnreadHook({
  user = { id: 'u-1' },
  isAuthenticated = true,
  logout = () => {},
  accessToken = null,
  queryState = {},
} = {}) {
  let capturedQueryOpts = null;
  const effects = [];

  const code = transpile(unreadHookSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]react['"];?/, 'const { useEffect } = dependencies.react;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/, 'const { useQuery } = dependencies.rq;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/api\/notificationKeys['"];?/, 'const { notificationKeys } = dependencies.keys;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/api\/notificationsApi['"];?/, 'const { notificationsApi } = dependencies.api;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/, 'const { useAuth } = dependencies.auth;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/notificationValidation['"];?/, 'const { getErrorStatusCode, shouldRetryNotificationsQuery } = dependencies.validation;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/, 'const { tokenStorage } = dependencies.tokenStorage;')
    .replace('export function useUnreadNotificationsCount', 'function useUnreadNotificationsCount')
    .concat('\nreturn useUnreadNotificationsCount;');

  const hook = new Function('dependencies', code)({
    react: { useEffect: (fn) => effects.push(fn) },
    rq: {
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
    },
    keys: { notificationKeys },
    api: { notificationsApi: { unread: async () => ({ unreadCount: 5 }) } },
    auth: { useAuth: () => ({ user, isAuthenticated, logout }) },
    validation,
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
  });

  hook();
  return {
    getOpts: () => capturedQueryOpts,
    flushEffects: () => effects.forEach((fn) => fn()),
  };
}

const unreadAuth = loadUnreadHook({ user: { id: 'u-1' }, isAuthenticated: true });
assert.strictEqual(unreadAuth.getOpts().enabled, true);
assert.strictEqual(unreadAuth.getOpts().select({ unreadCount: 4 }), 4);
assert.strictEqual(unreadAuth.getOpts().retry(0, { statusCode: 404 }), false);

const unreadGuest = loadUnreadHook({ user: null, isAuthenticated: false });
assert.strictEqual(unreadGuest.getOpts().enabled, false);

let loggedOutCount = 0;
const unread401NoToken = loadUnreadHook({
  logout: () => { loggedOutCount += 1; },
  accessToken: null,
  queryState: { isError: true, error: { statusCode: 401 } },
});
unread401NoToken.flushEffects();
assert.strictEqual(loggedOutCount, 1);

const unread401WithToken = loadUnreadHook({
  logout: () => { loggedOutCount += 1; },
  accessToken: 'still-present',
  queryState: { isError: true, error: { statusCode: 401 } },
});
unread401WithToken.flushEffects();
assert.strictEqual(loggedOutCount, 1);

// 3. Test feature hooks (useNotificationsPage, useNotificationsSearch, useReadNotification)
function loadFeatureHooks({
  logout = () => {},
  accessToken = null,
  listImpl = async () => ({ items: [], page: 1, limit: 20, total: 0, totalPages: 1, unreadCount: 0 }),
  markReadImpl = async () => ({ id: 'n-1', isRead: true, unreadCount: 1 }),
  markAllReadImpl = async () => ({ updatedCount: 2, unreadCount: 0 }),
  queryState = {},
  mutationState = {},
} = {}) {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const effects = [];
  const cancelled = [];
  const invalidated = [];
  const setCache = [];

  const code = transpile(featureHooksSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]react['"];?/, 'const { useEffect } = dependencies.react;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/, 'const { useMutation, useQuery, useQueryClient } = dependencies.rq;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/api\/notificationKeys['"];?/, 'const { notificationKeys } = dependencies.keys;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/api\/notificationsApi['"];?/, 'const { notificationsApi } = dependencies.api;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/, 'const { useAuth } = dependencies.auth;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/notificationValidation['"];?/, 'const { getErrorStatusCode, shouldRetryNotificationsQuery } = dependencies.validation;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/, 'const { tokenStorage } = dependencies.tokenStorage;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/constants['"];?/, 'const { NOTIFICATIONS_SEARCH_LIMIT, NOTIFICATION_STYLES } = dependencies.constants;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/utils\/notificationDisplay['"];?/, 'const { getNotificationContext, getNotificationKind, normalizeNotificationSearch } = dependencies.display;')
    .replace('export function useNotificationsPage', 'function useNotificationsPage')
    .replace('export function useNotificationsSearch', 'function useNotificationsSearch')
    .replace('export function useReadNotification', 'function useReadNotification')
    .concat('\nreturn { useNotificationsPage, useNotificationsSearch, useReadNotification };');

  const hooks = new Function('dependencies', code)({
    react: { useEffect: (fn) => effects.push(fn) },
    rq: {
      useQueryClient: () => ({
        cancelQueries: async (arg) => cancelled.push(arg),
        invalidateQueries: async (arg) => invalidated.push(arg),
        setQueryData: (key, data) => setCache.push({ key, data }),
      }),
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return { mutateAsync: opts.mutationFn, isError: false, error: null, ...mutationState };
      },
    },
    keys: { notificationKeys },
    api: { notificationsApi: { list: listImpl, markRead: markReadImpl, markAllRead: markAllReadImpl } },
    auth: { useAuth: () => ({ logout }) },
    validation,
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    constants: { NOTIFICATIONS_SEARCH_LIMIT, NOTIFICATION_STYLES },
    display: {
      getNotificationKind: () => 'incident',
      getNotificationContext: (item) => item.payload?.roomCode ?? '',
      normalizeNotificationSearch: (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim(),
    },
  });

  return {
    hooks,
    getQueryOpts: () => capturedQueryOpts,
    getMutationOpts: () => capturedMutationOpts,
    flushEffects: () => effects.forEach((fn) => fn()),
    cancelled,
    invalidated,
    setCache,
  };
}

// 3a. Search stops immediately when backend returns an empty page (avoids runaway pagination loop)
const pagesFetched = [];
const searchRun = loadFeatureHooks({
  listImpl: async (_userId, params) => {
    pagesFetched.push(params.page);
    if (params.page === 1) {
      return {
        items: [{ id: 'n-1', title: 'Sửa vòi nước', content: 'Phòng AG-302', payload: { roomCode: 'AG-302' } }],
        page: 1, limit: 20, total: 9999, totalPages: 500, unreadCount: 1,
      };
    }
    return { items: [], page: params.page, limit: 20, total: 9999, totalPages: 500, unreadCount: 1 };
  },
});
searchRun.hooks.useNotificationsSearch('u-1', 'voi nuoc', false);
const found = await searchRun.getQueryOpts().queryFn({ signal: new AbortController().signal });
assert.deepEqual(pagesFetched, [1, 2]);
assert.strictEqual(found.length, 1);
assert.strictEqual(found[0].id, 'n-1');

// 3b. Search enforces MAX_NOTIFICATION_SEARCH_PAGES (50) upper bound
const cappedPages = [];
const cappedSearch = loadFeatureHooks({
  listImpl: async (_userId, params) => {
    cappedPages.push(params.page);
    return {
      items: [{ id: `n-${params.page}`, title: 'Other', content: 'Other', payload: null }],
      page: params.page, limit: 20, total: 200_000, totalPages: 10_000, unreadCount: 0,
    };
  },
});
cappedSearch.hooks.useNotificationsSearch('u-1', 'khong-khop', true);
await cappedSearch.getQueryOpts().queryFn({ signal: new AbortController().signal });
assert.strictEqual(cappedPages.length, 50);

// 3c. Mutation updates unread cache & invalidates list queries + 401 logout
let mutationLogout = 0;
const readRun = loadFeatureHooks({
  logout: () => { mutationLogout += 1; },
  mutationState: { isError: true, error: { response: { status: 401 } } },
});
readRun.hooks.useReadNotification('u-1');
const resOne = await readRun.getMutationOpts().mutationFn({ id: 'n-1' });
await readRun.getMutationOpts().onSuccess(resOne);
assert.strictEqual(readRun.cancelled.length, 1);
assert.deepEqual(readRun.setCache[0], { key: notificationKeys.unread('u-1'), data: { unreadCount: 1 } });
assert.deepEqual(readRun.invalidated[0], { queryKey: notificationKeys.lists('u-1') });

readRun.flushEffects();
assert.strictEqual(mutationLogout, 1);

console.log('[PASS] Notifications hooks regression tests passed.');
