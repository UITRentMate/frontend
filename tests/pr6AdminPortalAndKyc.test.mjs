// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const { adminApiKeys } = await import('../src/features/admin-api/hooks/adminApiKeys.ts');
const { buildAdminRoomsParams } = await import('../src/features/admin-api/utils/validation.ts');
const {
  DANGER_BADGE_CLASS,
  DANGER_BUTTON_CLASS,
  formatAdminVnd,
  getAdminAccountStatusLabel,
  getAdminComplaintReasonLabel,
  getAdminKycStatusLabel,
  getAdminOccupancyLabel,
  isSafeHttpUrl,
  NEUTRAL_BADGE_CLASS,
  validateAuditDateRange,
} = await import('../src/features/admin-portal/utils/liveFormatters.ts');

test('PR 6 endpoints and adminApiKeys cover BE-6 admin rooms read endpoints', () => {
  assert.equal(ENDPOINTS.ADMIN_OPERATIONS.ROOMS, '/admin/rooms');
  assert.equal(
    ENDPOINTS.ADMIN_OPERATIONS.ROOM_DETAIL('room-123'),
    '/admin/rooms/room-123',
  );
  assert.deepEqual(adminApiKeys.rooms('admin-1'), ['admin-api', 'admin-1', 'rooms']);
  assert.deepEqual(
    adminApiKeys.roomsList('admin-1', { adminLocked: 'true', page: 1 }),
    ['admin-api', 'admin-1', 'rooms', 'list', { adminLocked: 'true', page: 1 }],
  );
  assert.deepEqual(
    adminApiKeys.roomDetail('admin-1', 'room-1'),
    ['admin-api', 'admin-1', 'rooms', 'detail', 'room-1'],
  );
});

test('buildAdminRoomsParams normalizes filters and validates pagination/keyword', () => {
  assert.deepEqual(
    buildAdminRoomsParams({
      adminLocked: 'true',
      visibilityStatus: 'VISIBLE',
      occupancyStatus: 'VACANT',
      keyword: '  P.101  ',
      page: 2,
      limit: 20,
    }),
    {
      adminLocked: 'true',
      visibilityStatus: 'VISIBLE',
      occupancyStatus: 'VACANT',
      keyword: 'P.101',
      page: 2,
      limit: 20,
    },
  );
  assert.deepEqual(buildAdminRoomsParams({ keyword: '   ' }), {});
  assert.throws(() => buildAdminRoomsParams({ page: 0 }));
  assert.throws(() => buildAdminRoomsParams({ keyword: 'x'.repeat(201) }));
});

test('PR 6 liveFormatters safely validate URLs and render Vietnamese labels', () => {
  assert.equal(isSafeHttpUrl('https://res.cloudinary.com/demo/image.png'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl(null), false);
  assert.equal(getAdminKycStatusLabel('APPROVED'), 'Đã duyệt');
  assert.equal(getAdminAccountStatusLabel('LOCKED'), 'Đã khóa');
  assert.equal(getAdminOccupancyLabel('HELD'), 'Đang giữ chỗ');
  assert.equal(getAdminComplaintReasonLabel('UNRESOLVED_REPAIR_72H'), 'Sự cố >72h chưa xử lý');
  assert.ok(formatAdminVnd(3500000).endsWith('đ'));
});

test('PR 6 badge and button classes use Tailwind v4 important suffix tokens', () => {
  assert.equal(
    DANGER_BADGE_CLASS,
    'border border-danger-border! bg-danger-soft! text-danger!',
  );
  assert.equal(
    NEUTRAL_BADGE_CLASS,
    'border border-border-subtle! bg-canvas! text-text-secondary!',
  );
  assert.equal(
    DANGER_BUTTON_CLASS,
    'bg-danger! border-danger! text-white! hover:opacity-90!',
  );
});

test('validateAuditDateRange rejects inverted date bounds and allows valid ranges', () => {
  assert.equal(validateAuditDateRange('', ''), null);
  assert.equal(validateAuditDateRange('2026-01-01', ''), null);
  assert.equal(validateAuditDateRange('', '2026-01-31'), null);
  assert.equal(validateAuditDateRange('2026-01-01', '2026-01-01'), null);
  assert.equal(validateAuditDateRange('2026-01-01', '2026-01-31'), null);
  assert.equal(
    validateAuditDateRange('2026-02-01', '2026-01-31'),
    'Ngày bắt đầu không được lớn hơn ngày kết thúc.',
  );
});
