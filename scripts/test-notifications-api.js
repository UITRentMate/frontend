import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const [endpointsSource, mockSource, apiSource, validationSource] = await Promise.all([
  readFile(new URL('../src/api/endpoints.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/api/notificationsMockData.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/api/notificationsApi.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/utils/notificationValidation.ts', import.meta.url), 'utf8'),
]);

const { ENDPOINTS } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(endpointsSource)).toString('base64')
);
const { notificationsMock, resetNotificationsMock } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(mockSource)).toString('base64')
);

const validationCode = transpile(validationSource)
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { isValidNonNegativeInt, assertValidUnreadCount, getErrorStatusCode, shouldRetryNotificationsQuery };');
const validation = new Function(validationCode)();

// 1. Mock behavior: pagination, filter, empty totalPages >= 1, mutations, reset
resetNotificationsMock();
const page1 = notificationsMock.list('u-1', { page: 1, limit: 2 });
assert.strictEqual(page1.items.length, 2);
assert.strictEqual(page1.totalPages, 3);
assert.strictEqual(page1.unreadCount, 2);

const unreadOnly = notificationsMock.list('u-1', { page: 1, limit: 10, isRead: false });
assert.strictEqual(unreadOnly.items.length, 2);
assert.strictEqual(unreadOnly.total, 2);

const readOne = notificationsMock.markRead('u-1', 'mock-notification-message');
assert.strictEqual(readOne.isRead, true);
assert.strictEqual(readOne.unreadCount, 1);
assert.throws(() => notificationsMock.markRead('u-1', 'does-not-exist'), /Không tìm thấy thông báo/);

const readAll = notificationsMock.markAllRead('u-1');
assert.deepEqual(readAll, { updatedCount: 1, unreadCount: 0 });

const emptyUnread = notificationsMock.list('u-1', { page: 1, limit: 10, isRead: false });
assert.strictEqual(emptyUnread.total, 0);
assert.strictEqual(emptyUnread.totalPages, 1);

resetNotificationsMock();
assert.strictEqual(notificationsMock.unread('u-1').unreadCount, 2);

// 2. Production API wrapper checks
function loadNotificationsApi({ useMock = false, getImpl, patchImpl } = {}) {
  const code = transpile(apiSource)
    .replace(/import\.meta\.env\.DEV\s*&&\s*import\.meta\.env\.VITE_NOTIFICATIONS_MOCK\s*===\s*['"]true['"]/g, String(useMock))
    .replace(/import\s+\{\s*ENDPOINTS\s*\}\s+from\s+['"]@\/api\/endpoints['"];?/, 'const { ENDPOINTS } = dependencies.endpoints;')
    .replace(/import\s+apiClient\s+from\s+['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.apiClient;')
    .replace(/import\s+\{\s*assertValidUnreadCount,\s*isValidNonNegativeInt\s*\}\s+from\s+['"]@\/utils\/notificationValidation['"];?/, 'const { assertValidUnreadCount, isValidNonNegativeInt } = dependencies.validation;')
    .replace('export const notificationsApi =', 'const notificationsApi =')
    .concat('\nreturn notificationsApi;');

  return new Function('dependencies', code)({
    endpoints: { ENDPOINTS },
    apiClient: {
      get: getImpl ?? (async () => ({ data: {} })),
      patch: patchImpl ?? (async () => ({ data: {} })),
    },
    validation,
  });
}

// 2a. Valid wrapped list + optional signal
let capturedGetArgs = null;
const apiValid = loadNotificationsApi({
  getImpl: async (url, config) => {
    capturedGetArgs = { url, config };
    if (url === ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT) {
      return { data: { data: { unreadCount: 3 } } };
    }
    return {
      data: {
        data: { items: [], page: 1, limit: 10, total: 0, totalPages: 1, unreadCount: 0 },
      },
    };
  },
  patchImpl: async (url) => {
    if (url === ENDPOINTS.NOTIFICATIONS.READ_ALL) {
      return { data: { updatedCount: 3, unreadCount: 0 } };
    }
    return { data: { id: 'n-1', isRead: true, unreadCount: 2 } };
  },
});

const listRes = await apiValid.list('u-1', { page: 1, limit: 10 });
assert.strictEqual(capturedGetArgs.url, ENDPOINTS.NOTIFICATIONS.LIST);
assert.deepEqual(capturedGetArgs.config.params, { page: 1, limit: 10 });
assert.strictEqual(listRes.totalPages, 1);
assert.strictEqual((await apiValid.unread('u-1')).unreadCount, 3);
assert.strictEqual((await apiValid.markRead('u-1', 'n/1')).unreadCount, 2);
assert.strictEqual((await apiValid.markAllRead('u-1')).unreadCount, 0);

// 2b. Rejects malformed payloads across list / unread / markRead / markAllRead
const apiInvalidList = loadNotificationsApi({
  getImpl: async () => ({ data: { items: [], total: 1, totalPages: 1, unreadCount: -1 } }),
});
await assert.rejects(() => apiInvalidList.list('u-1', { page: 1, limit: 10 }), /Danh sách thông báo không hợp lệ/);

const apiInvalidUnread = loadNotificationsApi({
  getImpl: async () => ({ data: { unreadCount: '3' } }),
});
await assert.rejects(() => apiInvalidUnread.unread('u-1'), /Số thông báo chưa đọc không hợp lệ/);

const apiInvalidPatch = loadNotificationsApi({
  patchImpl: async () => ({ data: { id: 'n-1', isRead: true, unreadCount: NaN } }),
});
await assert.rejects(() => apiInvalidPatch.markRead('u-1', 'n-1'), /Dữ liệu cập nhật thông báo không hợp lệ/);
await assert.rejects(() => apiInvalidPatch.markAllRead('u-1'), /Dữ liệu cập nhật thông báo không hợp lệ/);

const apiNullBody = loadNotificationsApi({
  getImpl: async () => ({ data: null }),
});
await assert.rejects(() => apiNullBody.unread('u-1'), /Máy chủ không trả về dữ liệu thông báo/);

console.log('[PASS] Notifications API regression tests passed.');
