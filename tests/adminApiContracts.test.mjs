// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  buildAdminAuditLogsParams,
  buildAdminDashboardOverviewParams,
  buildAdminDashboardTrendsParams,
  buildAdminUsersParams,
  validateAdminOptionalReason,
  validateAdminRequiredReason,
  validateWarnAdminUserPayload,
} = await import('../src/features/admin-api/utils/validation.ts');
const { adminApiKeys } = await import(
  '../src/features/admin-api/hooks/adminApiKeys.ts'
);

const UUID_1 = '11111111-2222-4333-8444-555555555555';
const UUID_2 = '22222222-3333-4444-8555-666666666666';
const BAD_UUID = 'bad-uuid';

test('Endpoints match admin-dashboard.yaml and admin-operations.yaml (11 endpoints)', () => {
  assert.equal(ENDPOINTS.ADMIN_DASHBOARD.OVERVIEW, '/admin/dashboard');
  assert.equal(ENDPOINTS.ADMIN_DASHBOARD.TRENDS, '/admin/dashboard/trends');

  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.USERS, '/admin/users');
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.USER_DETAIL(UUID_1), `/admin/users/${UUID_1}`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.LOCK_USER(UUID_1), `/admin/users/${UUID_1}/lock`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.UNLOCK_USER(UUID_1), `/admin/users/${UUID_1}/unlock`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.WARN_USER(UUID_1), `/admin/users/${UUID_1}/warnings`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.LOCK_ROOM(UUID_2), `/admin/rooms/${UUID_2}/lock`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.UNLOCK_ROOM(UUID_2), `/admin/rooms/${UUID_2}/unlock`);
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.AUDIT_LOGS, '/admin/audit-logs');
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.AUDIT_LOG_DETAIL(UUID_1), `/admin/audit-logs/${UUID_1}`);

  // Legacy ADMIN_PORTAL endpoints stay intact
  assert.equal(ENDPOINTS.ADMIN_PORTAL.OVERVIEW, '/admin/overview');
});

test('Admin dashboard overview params enforce paired from/to <= 365 days and locationKeyword', () => {
  assert.deepEqual(buildAdminDashboardOverviewParams(), {});
  assert.deepEqual(
    buildAdminDashboardOverviewParams({
      from: '2026-11-01',
      to: '2026-11-30',
      locationKeyword: '  Thủ Đức  ',
    }),
    { from: '2026-11-01', to: '2026-11-30', locationKeyword: 'Thủ Đức' },
  );

  // Paired guard
  assert.throws(() => buildAdminDashboardOverviewParams({ from: '2026-11-01' }));
  assert.throws(() => buildAdminDashboardOverviewParams({ to: '2026-11-30' }));
  // Reversed range
  assert.throws(() =>
    buildAdminDashboardOverviewParams({ from: '2026-12-01', to: '2026-11-01' }),
  );
  // > 365 calendar days (366 days inclusive: 2025-01-01..2026-01-02)
  assert.throws(() =>
    buildAdminDashboardOverviewParams({ from: '2025-01-01', to: '2026-01-02' }),
  );
  // Exactly 365 calendar days inclusive (2025-01-01..2025-12-31)
  assert.equal(
    buildAdminDashboardOverviewParams({ from: '2025-01-01', to: '2025-12-31' }).from,
    '2025-01-01',
  );
  // Whitespace-only or > 100 char locationKeyword
  assert.throws(() => buildAdminDashboardOverviewParams({ locationKeyword: '   ' }));
  assert.throws(() =>
    buildAdminDashboardOverviewParams({ locationKeyword: 'a'.repeat(101) }),
  );
});

test('Admin dashboard trends params reject simultaneous period and from/to', () => {
  assert.deepEqual(
    buildAdminDashboardTrendsParams({ period: 'LAST_7_DAYS', locationKeyword: 'Quận 10' }),
    { period: 'LAST_7_DAYS', locationKeyword: 'Quận 10' },
  );
  assert.deepEqual(
    buildAdminDashboardTrendsParams({ from: '2026-10-01', to: '2026-10-31' }),
    { from: '2026-10-01', to: '2026-10-31' },
  );
  assert.throws(() =>
    buildAdminDashboardTrendsParams({
      period: 'LAST_30_DAYS',
      from: '2026-10-01',
      to: '2026-10-31',
    }),
  );
  assert.throws(() =>
    buildAdminDashboardTrendsParams({ period: 'LAST_7_DAYS', from: '2026-10-01' }),
  );
});

test('Admin operations validators enforce reason length, limit <= 100, UUIDs, and query keys', () => {
  assert.ok(validateAdminRequiredReason('ngắn'));
  assert.ok(validateAdminRequiredReason('a'.repeat(1001)));
  assert.equal(validateAdminRequiredReason('Vi phạm quy định đăng tin giả mạo'), null);
  assert.equal(validateAdminOptionalReason(undefined), null);
  assert.ok(validateAdminOptionalReason('a'.repeat(1001)));

  assert.ok(validateWarnAdminUserPayload({ message: '1234' }));
  assert.ok(
    validateWarnAdminUserPayload({
      message: 'Cảnh báo lần 1 về nội dung tin đăng',
      relatedComplaintId: BAD_UUID,
    }),
  );
  assert.equal(
    validateWarnAdminUserPayload({
      message: 'Cảnh báo lần 1 về nội dung tin đăng',
      relatedComplaintId: UUID_1,
    }),
    null,
  );

  assert.deepEqual(
    buildAdminUsersParams({
      role: 'LANDLORD',
      accountStatus: 'ACTIVE',
      hasBadDebt: 'false',
      keyword: '  an gia ',
      page: 1,
      limit: 100,
    }),
    {
      role: 'LANDLORD',
      accountStatus: 'ACTIVE',
      hasBadDebt: 'false',
      keyword: 'an gia',
      page: 1,
      limit: 100,
    },
  );
  assert.throws(() => buildAdminUsersParams({ limit: 101 }));

  assert.deepEqual(
    buildAdminAuditLogsParams({
      entityType: 'USER',
      entityId: UUID_1,
      action: 'USER_LOCKED',
      actorId: UUID_2,
      from: '2026-12-01',
      to: '2026-12-25',
      page: 1,
      limit: 20,
    }),
    {
      entityType: 'USER',
      entityId: UUID_1,
      action: 'USER_LOCKED',
      actorId: UUID_2,
      from: '2026-12-01',
      to: '2026-12-25',
      page: 1,
      limit: 20,
    },
  );
  assert.throws(() => buildAdminAuditLogsParams({ entityId: BAD_UUID }));
  assert.throws(() => buildAdminAuditLogsParams({ from: 'not-a-date' }));

  assert.deepEqual(adminApiKeys.dashboardOverview('admin-1', { from: '2026-11-01', to: '2026-11-30' }), [
    'admin-api',
    'admin-1',
    'dashboard',
    'overview',
    { from: '2026-11-01', to: '2026-11-30' },
  ]);
  assert.deepEqual(adminApiKeys.auditLogDetail('admin-1', UUID_1), [
    'admin-api',
    'admin-1',
    'audit-logs',
    'detail',
    UUID_1,
  ]);
});
