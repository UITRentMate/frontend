// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { adminPortalKeys } = await import('../src/features/admin-portal/hooks/adminPortalKeys.ts');
const { createMockAdminUsers } = await import(
  '../src/features/admin-portal/services/mockUsersData.ts'
);
const { mockAdminUsersService: service } = await import(
  '../src/features/admin-portal/services/mockAdminUsersService.ts'
);
const {
  buildAdminUsersCsv,
  filterAdminUsers,
  getUserSummaryStats,
  isUserLocked,
  paginateAdminUsers,
  validateUserActionInput,
} = await import('../src/features/admin-portal/utils/userHelpers.ts');

async function withMockedApiClient(run) {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => null },
  });

  const { registerAdminPortalMockAdapter } = await import(
    '../src/features/admin-portal/api/adminPortalMockHandler.ts'
  );
  const cleanup = registerAdminPortalMockAdapter();

  try {
    const { adminPortalApi } = await import('../src/features/admin-portal/api/adminPortalApi.ts');
    await run(adminPortalApi);
  } finally {
    cleanup();
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
    if (originalSessionStorage) {
      Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage);
    } else {
      delete globalThis.sessionStorage;
    }
  }
}

test('Admin user query keys are admin-scoped and separate from overview keys', () => {
  assert.deepEqual(adminPortalKeys.users('admin-1'), ['admin-portal', 'admin-1', 'users']);
  assert.deepEqual(adminPortalKeys.userDetail('admin-1', 'usr-089'), [
    'admin-portal',
    'admin-1',
    'users',
    'usr-089',
  ]);
  assert.notDeepEqual(adminPortalKeys.users('admin-1'), adminPortalKeys.users('admin-2'));
});

test('User filters, summary stats, pagination, validation, and CSV export behave accurately', () => {
  const users = createMockAdminUsers();
  const stats = getUserSummaryStats(users);

  assert.equal(stats.totalUsers, users.length);
  assert.equal(stats.reportedUsers, users.filter((item) => item.isReported).length);
  assert.equal(stats.tenantUsers + stats.landlordUsers, users.length);
  assert.equal(stats.activeUsers + stats.lockedUsers, users.length);
  assert.equal(
    stats.tempLockedUsers + stats.permanentlyLockedUsers,
    stats.lockedUsers,
  );

  // Filter by role + reported status
  assert.equal(filterAdminUsers(users, 'landlord', 'reported', '').length, 1);
  assert.equal(filterAdminUsers(users, 'all', 'active', 'Lê Văn Nam').length, 1);
  // Phone search without spaces
  assert.equal(filterAdminUsers(users, 'all', 'all', '0912345678').length, 1);

  assert.equal(isUserLocked('active'), false);
  assert.equal(isUserLocked('temp_locked_review'), true);
  assert.equal(isUserLocked('permanently_locked'), true);

  const page1 = paginateAdminUsers(users, 1, 6);
  assert.equal(page1.items.length, 6);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 6);
  assert.ok(page1.totalPages >= 2);

  // Out-of-range page clamps safely
  const clamped = paginateAdminUsers(users, 99, 6);
  assert.equal(clamped.safePage, page1.totalPages);

  // Validation (aligned to backend: min 5 chars for warn/lock, optional for unlock)
  assert.ok(
    validateUserActionInput({ userId: 'usr-089', mode: 'warn', reason: 'abc' }),
  );
  assert.equal(
    validateUserActionInput({ userId: 'usr-089', mode: 'unlock', reason: '' }),
    null,
  );
  assert.ok(
    validateUserActionInput({
      userId: 'usr-089',
      mode: 'lock',
      reason: 'Vi phạm quy định đăng tin trên hệ thống RentMate.',
    }),
  );
  assert.equal(
    validateUserActionInput({
      userId: 'usr-089',
      mode: 'lock',
      lockType: 'temp_locked_7d',
      reason: 'Vi phạm quy định đăng tin và thu cọc ngoài luồng.',
    }),
    null,
  );

  // CSV contains UTF-8 BOM and escapes formula injection (including leading whitespace)
  const csv = buildAdminUsersCsv([
    { ...users[0], fullName: ' =SUM(A1:A2)' },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\' =SUM(A1:A2)"'));
});

test('Mock admin users service enforces warn, lock, unlock, 404, 409, and 422', async () => {
  service.reset();
  const list = await service.getUsers();
  assert.ok(list.length >= 6);

  const landlord = await service.getUserById('usr-089');
  assert.equal(landlord.role, 'landlord');
  assert.ok(landlord.landlordLegal);
  const initialActivityCount = landlord.activities.length;

  // Warn user appends immutable activity log
  const afterWarn = await service.performAction({
    userId: 'usr-089',
    mode: 'warn',
    reason: 'Nhắc nhở phản hồi yêu cầu sửa chữa trong vòng 24 giờ.',
  });
  assert.equal(afterWarn.warningCount, landlord.warningCount + 1);
  assert.equal(afterWarn.activities.length, initialActivityCount + 1);

  // Locking an already locked user returns 409
  await assert.rejects(
    () =>
      service.performAction({
        userId: 'usr-089',
        mode: 'lock',
        lockType: 'permanently_locked',
        reason: 'Thử khóa lại tài khoản đang bị tạm khóa.',
      }),
    (err) => err && err.status === 409,
  );

  // Unlock transitions user back to active and restores landlord vacant-rooms metric
  const afterUnlock = await service.performAction({
    userId: 'usr-089',
    mode: 'unlock',
    reason: 'Đã đối soát hoàn tất và xác minh không còn vi phạm.',
  });
  assert.equal(afterUnlock.status, 'active');
  assert.equal(
    afterUnlock.metrics.find((metric) => metric.id === 'vacant-rooms')?.subtitle,
    'Đang hiển thị',
  );
  assert.ok((afterUnlock.landlordLegal?.propertyRoomCount ?? 0) > 0);

  // Unlocking an active user returns 409
  await assert.rejects(
    () =>
      service.performAction({
        userId: 'usr-089',
        mode: 'unlock',
        reason: 'Mở khóa tài khoản vốn đang hoạt động bình thường.',
      }),
    (err) => err && err.status === 409,
  );

  // Lock active tenant with invalid short reason returns 422
  await assert.rejects(
    () =>
      service.performAction({
        userId: 'usr-142',
        mode: 'lock',
        lockType: 'temp_locked_7d',
        reason: 'Ngắn',
      }),
    (err) => err && err.status === 422,
  );

  // Missing user returns 404
  await assert.rejects(
    () => service.getUserById('missing-user-id'),
    (err) => err && err.status === 404,
  );
});

test('Mock HTTP admin users adapter returns clean ApiResponse envelope and enforces AbortSignal', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const listRes = await api.getUsers();
    assert.equal(listRes.success, true);
    assert.ok(Array.isArray(listRes.data));
    assert.ok(listRes.data.length >= 6);

    const detailRes = await api.getUserDetail('usr-142');
    assert.equal(detailRes.success, true);
    assert.equal(detailRes.data.role, 'tenant');
    assert.ok(detailRes.data.tenantProfile);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getUsers(aborted.signal));

    const lockRes = await api.performUserAction({
      userId: 'usr-142',
      mode: 'lock',
      lockType: 'temp_locked_7d',
      reason: 'Tạm khóa 7 ngày để xác minh phản ánh chậm thanh toán.',
    });
    assert.equal(lockRes.success, true);
    assert.equal(lockRes.data.status, 'temp_locked_7d');

    await assert.rejects(
      () => api.getUserDetail('nonexistent-user'),
      (err) => err && err.statusCode === 404,
    );
  });
});
