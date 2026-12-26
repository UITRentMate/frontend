import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  filterRepairTicketsByKeyword,
  getComplaintReasonLabelVi,
  getComplaintStatusLabelVi,
  getRepairPriorityLabelVi,
  getRepairStatusLabelVi,
  parseRoomIdFromInput,
  toIsoWithIctOffset,
  validateCreateComplaintForm,
  validateRepairAcceptForm,
  validateRepairCompleteForm,
  validateRepairRejectForm,
} = await import('../src/features/repair-tickets/utils/pr4bOpsMappers.ts');
const { getNotificationDestination } = await import(
  '../src/features/notifications/utils/notificationDisplay.ts'
);

const UUID_A = '550e8400-e29b-41d4-a716-446655440001';
const UUID_B = '550e8400-e29b-41d4-a716-446655440002';

test('Vietnamese label mappers cover repair and complaint enums', () => {
  assert.equal(getRepairStatusLabelVi('OPEN'), 'Chờ tiếp nhận');
  assert.equal(getRepairStatusLabelVi('IN_PROGRESS'), 'Đang xử lý');
  assert.equal(getRepairStatusLabelVi('AWAITING_CONFIRMATION'), 'Chờ nghiệm thu');
  assert.equal(getRepairStatusLabelVi('CLOSED'), 'Đã đóng');

  assert.equal(getRepairPriorityLabelVi('LOW'), 'Thấp');
  assert.equal(getRepairPriorityLabelVi('MEDIUM'), 'Trung bình');
  assert.equal(getRepairPriorityLabelVi('HIGH'), 'Cao');
  assert.equal(getRepairPriorityLabelVi('URGENT'), 'Khẩn cấp');

  assert.equal(getComplaintStatusLabelVi('SUBMITTED'), 'Đã gửi');
  assert.equal(getComplaintStatusLabelVi('INVESTIGATING'), 'Đang xác minh');
  assert.equal(getComplaintStatusLabelVi('NEED_MORE_INFO'), 'Cần bổ sung bằng chứng');
  assert.equal(getComplaintStatusLabelVi('RESOLVED'), 'Đã giải quyết');
  assert.equal(getComplaintStatusLabelVi('REJECTED'), 'Đã từ chối');

  assert.equal(getComplaintReasonLabelVi('UNRESOLVED_REPAIR_72H'), 'Sự cố quá 72 giờ chưa xử lý');
  assert.equal(getComplaintReasonLabelVi('LIQUIDATION_DISPUTE'), 'Tranh chấp thanh lý hợp đồng');
  assert.equal(getComplaintReasonLabelVi('FRAUD'), 'Nghi ngờ lừa đảo');
  assert.equal(getComplaintReasonLabelVi('ILLEGAL_PRICE_CHANGE'), 'Tăng giá trái thỏa thuận');
  assert.equal(getComplaintReasonLabelVi('PROPERTY_MISREPRESENTATION'), 'Tin đăng sai thực tế');
  assert.equal(getComplaintReasonLabelVi('OTHER'), 'Khác');
});

test('validateRepairRejectForm enforces 10-1000 char reason and 0-3 valid images', () => {
  const okImg = { type: 'image/jpeg', size: 100_000 };
  assert.ok(validateRepairRejectForm('quá ngắn', []));
  assert.ok(validateRepairRejectForm('123456789', []));
  assert.ok(validateRepairRejectForm('a'.repeat(1001), []));
  assert.ok(validateRepairRejectForm('Lý do hợp lệ đủ dài', [okImg, okImg, okImg, okImg]));
  assert.ok(validateRepairRejectForm('Lý do hợp lệ đủ dài', [{ type: 'application/pdf', size: 100 }]));
  assert.equal(validateRepairRejectForm('1234567890', []), null);
  assert.equal(validateRepairRejectForm('Vòi vẫn rỉ nước sau khi sửa', [okImg, okImg, okImg]), null);
});

test('validateRepairCompleteForm enforces 1-5 images and paired repairCost/costBearer', () => {
  const okImg = { type: 'image/png', size: 200_000 };
  assert.ok(validateRepairCompleteForm('', '', []));
  assert.ok(validateRepairCompleteForm('', '', [okImg, okImg, okImg, okImg, okImg, okImg]));
  assert.ok(validateRepairCompleteForm('250000', '', [okImg]));
  assert.ok(validateRepairCompleteForm('', 'TENANT', [okImg]));
  assert.ok(validateRepairCompleteForm('100.123', 'TENANT', [okImg]));
  assert.ok(validateRepairCompleteForm('-5000', 'LANDLORD', [okImg]));
  assert.ok(validateRepairCompleteForm('1000000000000', 'TENANT', [okImg]));
  assert.equal(validateRepairCompleteForm('999999999999.99', 'TENANT', [okImg]), null);
  assert.equal(validateRepairCompleteForm('', '', [okImg]), null);
  assert.equal(validateRepairCompleteForm('250000', 'TENANT', [okImg]), null);
  assert.equal(validateRepairCompleteForm('0', 'LANDLORD', [okImg]), null);
});

test('validateRepairAcceptForm and toIsoWithIctOffset handle ICT datetime safely', () => {
  const nowMs = Date.parse('2026-12-27T09:00:00+07:00');
  assert.equal(toIsoWithIctOffset('2026-12-27T09:30'), '2026-12-27T09:30:00+07:00');
  assert.equal(toIsoWithIctOffset('2026-02-31T09:00'), null);
  assert.equal(toIsoWithIctOffset('2026-12-27T25:00'), null);
  assert.equal(toIsoWithIctOffset('invalid'), null);
  assert.ok(validateRepairAcceptForm('abcd', '2026-12-27T09:30', nowMs));
  assert.ok(validateRepairAcceptForm('Kiểm tra đường ống nước', '2026-12-27T08:50', nowMs));
  assert.equal(validateRepairAcceptForm('Kiểm tra đường ống nước', '2026-12-27T08:57', nowMs), null);
  assert.equal(validateRepairAcceptForm('Kiểm tra đường ống nước', '2026-12-27T10:00', nowMs), null);
});

test('validateCreateComplaintForm enforces targets, mutual exclusivity, and text bounds', () => {
  const base = {
    reason: 'FRAUD',
    subject: 'Tiêu đề đủ dài',
    description: 'Nội dung mô tả đủ dài trên mười ký tự',
  };
  assert.ok(validateCreateComplaintForm(base));
  assert.ok(validateCreateComplaintForm({ ...base, originTicketId: UUID_A, contractId: UUID_B }));
  assert.ok(validateCreateComplaintForm({ ...base, originTicketId: UUID_A, subject: '1234' }));
  assert.ok(validateCreateComplaintForm({ ...base, originTicketId: UUID_A, description: '123456789' }));
  assert.ok(
    validateCreateComplaintForm({
      ...base,
      originTicketId: UUID_A,
      evidence: { type: 'application/pdf', size: 100 },
    }),
  );
  assert.ok(
    validateCreateComplaintForm({
      ...base,
      originTicketId: UUID_A,
      evidence: { type: 'image/png', size: 5 * 1024 * 1024 + 1 },
    }),
  );
  assert.equal(
    validateCreateComplaintForm({
      ...base,
      originTicketId: UUID_A,
      evidence: { type: 'image/webp', size: 2048 },
    }),
    null,
  );
  assert.equal(validateCreateComplaintForm({ ...base, originTicketId: UUID_A }), null);
  assert.equal(validateCreateComplaintForm({ ...base, contractId: UUID_B }), null);
  assert.equal(validateCreateComplaintForm({ ...base, targetRoomId: UUID_A }), null);
});

test('parseRoomIdFromInput parses raw UUID or /rooms/<uuid> URL', () => {
  assert.equal(parseRoomIdFromInput(UUID_A), UUID_A);
  assert.equal(parseRoomIdFromInput(`https://rentmate.vn/rooms/${UUID_B}?tab=info`), UUID_B);
  assert.equal(parseRoomIdFromInput(`/rooms/${UUID_A.toUpperCase()}`), UUID_A);
  assert.equal(parseRoomIdFromInput(`/rooms/${UUID_A}extra`), null);
  assert.equal(parseRoomIdFromInput('not-a-room-id'), null);
});

test('filterRepairTicketsByKeyword filters Vietnamese accent-insensitively', () => {
  const items = [
    { title: 'Vòi nước rò rỉ', room: { roomCode: 'P101' }, property: { name: 'Nhà trọ Xanh' } },
    { title: 'Hỏng điều hòa', room: null, property: { name: 'Khu trọ Bình Minh' } },
  ];
  assert.equal(filterRepairTicketsByKeyword(items, 'voi nuoc').length, 1);
  assert.equal(filterRepairTicketsByKeyword(items, 'p101').length, 1);
  assert.equal(filterRepairTicketsByKeyword(items, 'binh minh').length, 1);
  assert.equal(filterRepairTicketsByKeyword(items, '').length, 2);
});

test('getNotificationDestination allows Landlord/Admin routes with query and blocks unsafe paths', () => {
  const mk = (actionUrl, eventType = 'SYSTEM', category = 'SYSTEM') => ({
    id: 'n1',
    eventType,
    category,
    title: 't',
    content: null,
    actionUrl,
    relatedEntityType: null,
    relatedEntityId: null,
    payload: null,
    isRead: false,
    createdAt: '2026-12-26T00:00:00.000Z',
  });
  assert.equal(
    getNotificationDestination(mk(`/landlord/incidents?ticketId=${UUID_A}`), 'incident'),
    `/landlord/incidents?ticketId=${UUID_A}`,
  );
  assert.equal(
    getNotificationDestination(mk('/admin/landlord-kyc'), 'system'),
    '/admin/landlord-kyc',
  );
  assert.equal(
    getNotificationDestination(mk(`/admin/complaints/${UUID_A}`), 'complaint'),
    `/admin/complaints/${UUID_A}`,
  );
  assert.equal(
    getNotificationDestination(mk('/landlord/utilities-invoices'), 'invoice'),
    '/landlord/utilities-invoices',
  );
  assert.equal(
    getNotificationDestination(mk('/resident-invitations'), 'system'),
    '/resident-invitations',
  );
  assert.equal(
    getNotificationDestination(mk('/roommates/groups'), 'system'),
    '/roommates/groups',
  );
  assert.equal(getNotificationDestination(mk('//evil.com/phish'), 'system'), undefined);
  assert.equal(getNotificationDestination(mk('/\\evil.com'), 'system'), undefined);
  assert.equal(getNotificationDestination(mk('/incidents\nfoo'), 'system'), undefined);
  assert.equal(getNotificationDestination(mk('/incidents\rfoo'), 'system'), undefined);
  assert.equal(getNotificationDestination(mk('/incidents\tfoo'), 'system'), undefined);
  assert.equal(getNotificationDestination(mk('/incidents\0foo'), 'system'), undefined);
});
