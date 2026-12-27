// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const { isValidBillingMonth, validateImageUploadBatch } = await import(
  '../src/utils/contractValidators.ts'
);

const {
  buildInvoicesListParams,
  buildRoomMeterReadingsParams,
  validateCancelInvoicePayload,
  validateCreateInvoicePayload,
  validateRecordMeterReadingPayload,
  validateUpdateDraftInvoicePayload,
} = await import('../src/features/meters-invoices/utils/validation.ts');
const { metersInvoicesKeys } = await import(
  '../src/features/meters-invoices/hooks/metersInvoicesKeys.ts'
);

const {
  buildDebtsListParams,
  validateConfirmPaymentProofPayload,
  validateRejectPaymentProofPayload,
  validateSubmitPaymentProofPayload,
} = await import('../src/features/invoice-payments-debts/utils/validation.ts');
const { invoicePaymentsDebtsKeys } = await import(
  '../src/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys.ts'
);

const {
  buildRepairTicketsListParams,
  validateAcceptRepairTicketPayload,
  validateCompleteRepairTicketPayload,
  validateCreateRepairTicketPayload,
  validateRejectRepairCompletionPayload,
} = await import('../src/features/repair-tickets/utils/validation.ts');
const { repairTicketKeys } = await import(
  '../src/features/repair-tickets/hooks/repairTicketKeys.ts'
);

const {
  buildComplaintsListParams,
  validateCreateComplaintPayload,
  validateRequestEvidencePayload,
  validateResolveComplaintPayload,
  validateSubmitComplaintEvidencePayload,
} = await import('../src/features/complaints-management/utils/validation.ts');
const { complaintsManagementKeys } = await import(
  '../src/features/complaints-management/hooks/complaintsManagementKeys.ts'
);

const { buildNotificationsListParams } = await import(
  '../src/features/in-app-notifications/utils/validation.ts'
);
const { inAppNotificationKeys } = await import(
  '../src/features/in-app-notifications/hooks/inAppNotificationKeys.ts'
);

const UUID_1 = '11111111-2222-4333-8444-555555555555';
const UUID_2 = '22222222-3333-4444-8555-666666666666';
const UUID_3 = '33333333-4444-4555-8666-777777777777';
const BAD_UUID = 'bad-uuid';
const JPEG = { type: 'image/jpeg', size: 120_000, name: 'photo.jpg' };
const TOO_LARGE = { type: 'image/png', size: 5 * 1024 * 1024 + 1, name: 'big.png' };

test('Endpoints match all 5 Group 4 backend OpenAPI specs (32 endpoints)', () => {
  // meters-and-invoices.yaml (7)
  assert.equal(
    ENDPOINTS.METERS_INVOICES.RECORD_METER_READING(UUID_1),
    `/contracts/${UUID_1}/meter-readings`,
  );
  assert.equal(
    ENDPOINTS.METERS_INVOICES.LIST_ROOM_METER_READINGS(UUID_2),
    `/rooms/${UUID_2}/meter-readings`,
  );
  assert.equal(
    ENDPOINTS.METERS_INVOICES.CREATE_INVOICE(UUID_1),
    `/contracts/${UUID_1}/invoices`,
  );
  assert.equal(ENDPOINTS.METERS_INVOICES.LIST_INVOICES, '/invoices');
  assert.equal(ENDPOINTS.METERS_INVOICES.INVOICE_DETAIL(UUID_3), `/invoices/${UUID_3}`);
  assert.equal(ENDPOINTS.METERS_INVOICES.ISSUE_INVOICE(UUID_3), `/invoices/${UUID_3}/issue`);
  assert.equal(ENDPOINTS.METERS_INVOICES.CANCEL_INVOICE(UUID_3), `/invoices/${UUID_3}/cancel`);

  // invoice-payments-and-debts.yaml (6)
  assert.equal(
    ENDPOINTS.INVOICE_PAYMENTS_DEBTS.PAYMENT_PROOFS(UUID_3),
    `/invoices/${UUID_3}/payment-proofs`,
  );
  assert.equal(
    ENDPOINTS.INVOICE_PAYMENTS_DEBTS.CONFIRM_PROOF(UUID_2),
    `/payment-proofs/${UUID_2}/confirm`,
  );
  assert.equal(
    ENDPOINTS.INVOICE_PAYMENTS_DEBTS.REJECT_PROOF(UUID_2),
    `/payment-proofs/${UUID_2}/reject`,
  );
  assert.equal(ENDPOINTS.INVOICE_PAYMENTS_DEBTS.DEBTS_LIST, '/debts');
  assert.equal(ENDPOINTS.INVOICE_PAYMENTS_DEBTS.DEBT_DETAIL(UUID_3), `/debts/${UUID_3}`);

  // repair-tickets.yaml (7)
  assert.equal(ENDPOINTS.REPAIR_TICKETS.CREATE, '/repair-tickets');
  assert.equal(ENDPOINTS.REPAIR_TICKETS.LIST, '/repair-tickets');
  assert.equal(ENDPOINTS.REPAIR_TICKETS.DETAIL(UUID_1), `/repair-tickets/${UUID_1}`);
  assert.equal(ENDPOINTS.REPAIR_TICKETS.ACCEPT(UUID_1), `/repair-tickets/${UUID_1}/accept`);
  assert.equal(ENDPOINTS.REPAIR_TICKETS.COMPLETE(UUID_1), `/repair-tickets/${UUID_1}/complete`);
  assert.equal(
    ENDPOINTS.REPAIR_TICKETS.CONFIRM_COMPLETION(UUID_1),
    `/repair-tickets/${UUID_1}/confirm-completion`,
  );
  assert.equal(
    ENDPOINTS.REPAIR_TICKETS.REJECT_COMPLETION(UUID_1),
    `/repair-tickets/${UUID_1}/reject-completion`,
  );

  // complaints.yaml (7)
  assert.equal(ENDPOINTS.COMPLAINTS_MANAGEMENT.CREATE, '/complaints');
  assert.equal(ENDPOINTS.COMPLAINTS_MANAGEMENT.LIST, '/complaints');
  assert.equal(ENDPOINTS.COMPLAINTS_MANAGEMENT.DETAIL(UUID_1), `/complaints/${UUID_1}`);
  assert.equal(ENDPOINTS.COMPLAINTS_MANAGEMENT.EVIDENCE(UUID_1), `/complaints/${UUID_1}/evidence`);
  assert.equal(
    ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_INVESTIGATE(UUID_1),
    `/admin/complaints/${UUID_1}/investigate`,
  );
  assert.equal(
    ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_EVIDENCE_REQUESTS(UUID_1),
    `/admin/complaints/${UUID_1}/evidence-requests`,
  );
  assert.equal(
    ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_RESOLUTION(UUID_1),
    `/admin/complaints/${UUID_1}/resolution`,
  );

  // notifications.yaml (5)
  assert.equal(ENDPOINTS.IN_APP_NOTIFICATIONS.LIST, '/notifications');
  assert.equal(ENDPOINTS.IN_APP_NOTIFICATIONS.UNREAD_COUNT, '/notifications/unread-count');
  assert.equal(ENDPOINTS.IN_APP_NOTIFICATIONS.READ_ALL, '/notifications/read-all');
  assert.equal(ENDPOINTS.IN_APP_NOTIFICATIONS.DETAIL(UUID_1), `/notifications/${UUID_1}`);
  assert.equal(ENDPOINTS.IN_APP_NOTIFICATIONS.MARK_READ(UUID_1), `/notifications/${UUID_1}/read`);

  // Existing legacy endpoints stay intact
  assert.equal(ENDPOINTS.LANDLORD_UTILITIES_INVOICES.OVERVIEW, '/landlord/utilities-invoices-overview');
  assert.equal(ENDPOINTS.LANDLORD_DEBT_LEDGER.OVERVIEW, '/landlord/debt-ledger-overview');
  assert.equal(ENDPOINTS.LANDLORD_INCIDENTS.OVERVIEW, '/landlord/incidents');
});

test('Meters & invoices validators enforce billingMonth, reading regex, and line items', () => {
  assert.equal(isValidBillingMonth('2026-04'), true);
  assert.equal(isValidBillingMonth('2026-13'), false);
  assert.equal(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-04',
      meterType: 'ELECTRICITY',
      currentValue: '150.5',
      photo: JPEG,
    }),
    null,
  );
  assert.ok(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-00',
      meterType: 'ELECTRICITY',
      currentValue: '150.5',
      photo: JPEG,
    }),
  );
  assert.ok(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-04',
      meterType: 'WATER',
      currentValue: '12.1234',
      photo: JPEG,
    }),
  );

  assert.equal(
    validateCreateInvoicePayload({
      invoiceType: 'MONTHLY',
      billingMonth: '2026-04',
      useWaterEstimate: true,
    }),
    null,
  );
  assert.equal(
    validateCreateInvoicePayload({
      invoiceType: 'ADJUSTMENT',
      adjustsInvoiceId: UUID_1,
      reason: 'Điều chỉnh tiền điện ghi nhầm',
      items: [{ description: 'Chênh lệch điện', quantity: 10, unitPrice: 3500 }],
    }),
    null,
  );
  assert.ok(
    validateCreateInvoicePayload({
      invoiceType: 'ADJUSTMENT',
      adjustsInvoiceId: BAD_UUID,
      reason: 'ngắn',
      items: [],
    }),
  );
  assert.ok(validateCancelInvoicePayload({ cancelledReason: 'ab' }));
  assert.equal(validateCancelInvoicePayload({ cancelledReason: 'Nhập nhầm kỳ hóa đơn' }), null);
  assert.equal(
    validateUpdateDraftInvoicePayload({
      items: [{ itemType: 'SERVICE_FEE', description: 'Wifi', quantity: 1, unitPrice: 100000 }],
    }),
    null,
  );

  assert.equal(buildRoomMeterReadingsParams({ meterType: 'WATER', limit: 100 }).limit, 100);
  assert.throws(() => buildRoomMeterReadingsParams({ limit: 101 }));
  assert.throws(() => buildInvoicesListParams({ billingMonth: '2026-99' }));
  assert.deepEqual(metersInvoicesKeys.invoiceDetail('u1', UUID_1), [
    'meters-invoices',
    'u1',
    'invoice',
    UUID_1,
  ]);
});

test('Invoice payments & debts validators enforce decimal amount, proof file, and pagination', () => {
  assert.equal(
    validateSubmitPaymentProofPayload({ amountReported: '3500000.50', proof: JPEG }),
    null,
  );
  assert.ok(
    validateSubmitPaymentProofPayload({ amountReported: '0.00', proof: JPEG }),
  );
  assert.ok(
    validateSubmitPaymentProofPayload({ amountReported: '3500000', proof: TOO_LARGE }),
  );
  assert.equal(validateConfirmPaymentProofPayload({ confirmedAmount: 3500000 }), null);
  assert.ok(validateConfirmPaymentProofPayload({ confirmedAmount: 0 }));
  assert.ok(validateRejectPaymentProofPayload({ rejectionReason: '1234' }));
  assert.equal(validateRejectPaymentProofPayload({ rejectionReason: 'Ảnh chuyển khoản bị mờ' }), null);

  assert.equal(buildDebtsListParams({ status: 'OVERDUE', page: 1, pageSize: 50 }).pageSize, 50);
  assert.throws(() => buildDebtsListParams({ pageSize: 51 }));
  assert.deepEqual(invoicePaymentsDebtsKeys.debtDetail('u1', UUID_1), [
    'invoice-payments-debts',
    'u1',
    'debt',
    UUID_1,
  ]);
});

test('Repair tickets validators enforce attachment counts, target room/property, and paired cost fields', () => {
  assert.equal(validateImageUploadBatch([JPEG], 1, 5, 'ảnh sự cố'), null);
  assert.ok(validateImageUploadBatch([], 1, 5, 'ảnh sự cố'));
  assert.ok(validateImageUploadBatch([JPEG, JPEG, JPEG, JPEG, JPEG, JPEG], 1, 5, 'ảnh sự cố'));

  assert.equal(
    validateCreateRepairTicketPayload({
      roomId: UUID_1,
      title: 'Máy lạnh chảy nước',
      description: 'Máy lạnh bị chảy nước xuống tường từ tối qua.',
      priority: 'HIGH',
      attachments: [JPEG],
    }),
    null,
  );
  // Missing both roomId and propertyId
  assert.ok(
    validateCreateRepairTicketPayload({
      title: 'Hỏng đèn hành lang',
      description: 'Đèn tầng 2 bị nhấp nháy liên tục không sáng.',
      attachments: [JPEG],
    }),
  );
  assert.equal(
    validateAcceptRepairTicketPayload({
      resolutionPlan: 'Gọi thợ điện lạnh kiểm tra vào sáng mai.',
      scheduledAt: '2030-01-10T09:00:00+07:00',
    }),
    null,
  );
  // Paired repairCost + costBearer
  assert.ok(
    validateCompleteRepairTicketPayload({
      attachments: [JPEG],
      repairCost: 350000,
    }),
  );
  assert.ok(
    validateCompleteRepairTicketPayload({
      attachments: [JPEG],
      costBearer: 'LANDLORD',
    }),
  );
  assert.equal(
    validateCompleteRepairTicketPayload({
      attachments: [JPEG],
      repairCost: 0,
      costBearer: 'LANDLORD',
    }),
    null,
  );
  assert.equal(
    validateRejectRepairCompletionPayload({
      reason: 'Máy lạnh chạy thử 30 phút vẫn còn chảy nước.',
      attachments: [],
    }),
    null,
  );
  assert.ok(
    validateRejectRepairCompletionPayload({
      reason: 'Máy lạnh chạy thử 30 phút vẫn còn chảy nước.',
      attachments: [JPEG, JPEG, JPEG, JPEG],
    }),
  );
  assert.deepEqual(buildRepairTicketsListParams({ status: 'OPEN', limit: 20 }).limit, 20);
  assert.deepEqual(repairTicketKeys.detail('u1', UUID_1), ['repair-tickets', 'u1', 'detail', UUID_1]);
});

test('Complaints & notifications validators enforce branch rules, evidence rules, and eventType regex', () => {
  // Missing target
  assert.ok(
    validateCreateComplaintPayload({
      reason: 'OTHER',
      subject: 'Tiêu đề đủ dài',
      description: 'Mô tả chi tiết đủ mười ký tự.',
    }),
  );
  // Forbidden originTicketId + contractId together
  assert.ok(
    validateCreateComplaintPayload({
      originTicketId: UUID_1,
      contractId: UUID_2,
      reason: 'UNRESOLVED_REPAIR_72H',
      subject: 'Tiêu đề đủ dài',
      description: 'Mô tả chi tiết đủ mười ký tự.',
    }),
  );
  assert.equal(
    validateCreateComplaintPayload({
      originTicketId: UUID_1,
      reason: 'UNRESOLVED_REPAIR_72H',
      subject: 'Sự cố quá 72 giờ chưa xử lý',
      description: 'Đã gửi phiếu báo hỏng quá 72 giờ nhưng chủ trọ chưa phản hồi.',
    }),
    null,
  );
  // Evidence requires at least file or note
  assert.ok(validateSubmitComplaintEvidencePayload({}));
  assert.equal(
    validateSubmitComplaintEvidencePayload({ evidenceNote: 'Bổ sung sao kê chuyển khoản' }),
    null,
  );
  assert.equal(
    validateRequestEvidencePayload({
      recipientUserId: UUID_1,
      message: 'Vui lòng gửi thêm ảnh biên bản bàn giao phòng.',
    }),
    null,
  );
  assert.equal(
    validateResolveComplaintPayload({
      status: 'RESOLVED',
      resolution: 'Đã đối soát bằng chứng và đề nghị điều chỉnh bảng thanh lý.',
    }),
    null,
  );
  assert.deepEqual(buildComplaintsListParams({ status: 'SUBMITTED', limit: 20 }).limit, 20);
  assert.deepEqual(complaintsManagementKeys.detail('u1', UUID_1), [
    'complaints-management',
    'u1',
    'detail',
    UUID_1,
  ]);

  // Notifications
  assert.deepEqual(
    buildNotificationsListParams({ category: 'FINANCE', eventType: 'INVOICE_ISSUED', isRead: false, limit: 20 }),
    { category: 'FINANCE', eventType: 'INVOICE_ISSUED', isRead: false, limit: 20 },
  );
  assert.throws(() => buildNotificationsListParams({ eventType: 'invalid-lowercase' }));
  assert.deepEqual(inAppNotificationKeys.unreadCount('u1'), [
    'in-app-notifications',
    'u1',
    'unread-count',
  ]);
});
