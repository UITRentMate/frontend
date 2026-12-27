// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  extractSafeDownloadFilename,
  isValidIsoDate,
  isValidIsoDateTimeWithOffset,
  validateImageUploadFile,
  validatePagination,
} = await import('../src/utils/contractValidators.ts');

const {
  buildViewingAppointmentsParams,
  validateCreateViewingAppointment,
  validateViewingReason,
} = await import('../src/features/viewing-appointments/utils/validation.ts');
const { viewingAppointmentKeys } = await import(
  '../src/features/viewing-appointments/hooks/viewingAppointmentKeys.ts'
);

const {
  buildRentalRequestsParams,
  validateCreateRentalRequest,
  validateRentalRejectReason,
} = await import('../src/features/rental-requests/utils/validation.ts');
const { rentalRequestKeys } = await import(
  '../src/features/rental-requests/hooks/rentalRequestKeys.ts'
);

const {
  buildContractsListParams,
  validateCancelHoldReason,
  validateDepositReceiptInput,
  validateDraftUpdate,
  validateHandoverInput,
  validateRejectReceiptReason,
  validateRevisionNote,
} = await import('../src/features/contracts-deposits/utils/validation.ts');
const { contractsDepositsKeys } = await import(
  '../src/features/contracts-deposits/hooks/contractsDepositsKeys.ts'
);

const {
  buildResidentInvitationsParams,
  validateResidentIdentifier,
} = await import('../src/features/contract-residents/utils/validation.ts');
const { contractResidentKeys } = await import(
  '../src/features/contract-residents/hooks/contractResidentKeys.ts'
);

const {
  validateCreateRenewalPayload,
  validateRespondRenewalPayload,
} = await import('../src/features/contract-renewals/utils/validation.ts');
const { contractRenewalKeys } = await import(
  '../src/features/contract-renewals/hooks/contractRenewalKeys.ts'
);

const {
  buildAdminBadDebtsParams,
  validateDisputePayload,
  validateLiquidationInput,
  validateTerminationNoticePayload,
  validateUnilateralLiquidationPayload,
} = await import('../src/features/termination-liquidation/utils/validation.ts');
const { terminationLiquidationKeys } = await import(
  '../src/features/termination-liquidation/hooks/terminationLiquidationKeys.ts'
);

const {
  buildResidenceReportQueryParams,
  validateExportResidenceReportPayload,
  validateRemindResidencePayload,
} = await import('../src/features/residence-reports/utils/validation.ts');
const { residenceReportKeys } = await import(
  '../src/features/residence-reports/hooks/residenceReportKeys.ts'
);

const UUID_1 = '11111111-2222-4333-8444-555555555555';
const UUID_2 = '22222222-3333-4444-8555-666666666666';
const UUID_3 = '33333333-4444-4555-8666-777777777777';
const BAD_UUID = 'not-a-uuid';

const VALID_JPEG = { type: 'image/jpeg', size: 120_000 };
const VALID_PNG = { type: 'image/png', size: 240_000 };
const TOO_LARGE = { type: 'image/png', size: 5 * 1024 * 1024 + 1 };
const BAD_MIME = { type: 'application/pdf', size: 1000 };

test('Endpoints match all 7 Group 3 backend OpenAPI specs (49 endpoints)', () => {
  // 1. viewing-appointments.yaml
  assert.equal(ENDPOINTS.VIEWING_APPOINTMENTS.LIST, '/viewing-appointments');
  assert.equal(ENDPOINTS.VIEWING_APPOINTMENTS.CREATE, '/viewing-appointments');
  assert.equal(ENDPOINTS.VIEWING_APPOINTMENTS.DETAIL(UUID_1), `/viewing-appointments/${UUID_1}`);
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.CONFIRM(UUID_1),
    `/viewing-appointments/${UUID_1}/confirm`,
  );
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.REJECT(UUID_1),
    `/viewing-appointments/${UUID_1}/reject`,
  );
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.CANCEL(UUID_1),
    `/viewing-appointments/${UUID_1}/cancel`,
  );

  // 2. rental-requests.yaml
  assert.equal(ENDPOINTS.RENTAL_REQUESTS.LIST, '/rental-requests');
  assert.equal(ENDPOINTS.RENTAL_REQUESTS.CREATE, '/rental-requests');
  assert.equal(ENDPOINTS.RENTAL_REQUESTS.DETAIL(UUID_1), `/rental-requests/${UUID_1}`);
  assert.equal(ENDPOINTS.RENTAL_REQUESTS.APPROVE(UUID_1), `/rental-requests/${UUID_1}/approve`);
  assert.equal(ENDPOINTS.RENTAL_REQUESTS.REJECT(UUID_1), `/rental-requests/${UUID_1}/reject`);

  // 3. contracts-and-deposits.yaml
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.LIST, '/contracts');
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.DETAIL(UUID_1), `/contracts/${UUID_1}`);
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.UPDATE_DRAFT(UUID_1), `/contracts/${UUID_1}`);
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.SEND(UUID_1), `/contracts/${UUID_1}/send`);
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.ACCEPT(UUID_1), `/contracts/${UUID_1}/accept`);
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.REQUEST_REVISION(UUID_1),
    `/contracts/${UUID_1}/request-revision`,
  );
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.HANDOVER(UUID_1), `/contracts/${UUID_1}/handover`);
  assert.equal(ENDPOINTS.CONTRACTS_DEPOSITS.ACTIVATE(UUID_1), `/contracts/${UUID_1}/activate`);
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.CANCEL_HOLD(UUID_1),
    `/contracts/${UUID_1}/cancel-hold`,
  );
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.DEPOSIT_RECEIPTS(UUID_1),
    `/contracts/${UUID_1}/deposit-receipts`,
  );
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.CONFIRM_RECEIPT(UUID_2),
    `/deposit-receipts/${UUID_2}/confirm`,
  );
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.REJECT_RECEIPT(UUID_2),
    `/deposit-receipts/${UUID_2}/reject`,
  );

  // 4. contract-residents.yaml
  assert.equal(ENDPOINTS.CONTRACT_RESIDENTS.LIST(UUID_1), `/contracts/${UUID_1}/residents`);
  assert.equal(ENDPOINTS.CONTRACT_RESIDENTS.INVITE(UUID_1), `/contracts/${UUID_1}/invitations`);
  assert.equal(ENDPOINTS.CONTRACT_RESIDENTS.MY_INVITATIONS, '/resident-invitations');
  assert.equal(
    ENDPOINTS.CONTRACT_RESIDENTS.ACCEPT_INVITATION(UUID_2),
    `/resident-invitations/${UUID_2}/accept`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_RESIDENTS.REJECT_INVITATION(UUID_2),
    `/resident-invitations/${UUID_2}/reject`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_RESIDENTS.CANCEL_INVITATION(UUID_2),
    `/resident-invitations/${UUID_2}/cancel`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_RESIDENTS.REMOVE_RESIDENT(UUID_1, UUID_3),
    `/contracts/${UUID_1}/residents/${UUID_3}`,
  );

  // 5. contract-renewals.yaml
  assert.equal(ENDPOINTS.CONTRACT_RENEWALS.LIST(UUID_1), `/contracts/${UUID_1}/renewals`);
  assert.equal(ENDPOINTS.CONTRACT_RENEWALS.CREATE(UUID_1), `/contracts/${UUID_1}/renewals`);
  assert.equal(
    ENDPOINTS.CONTRACT_RENEWALS.RESPOND(UUID_1, UUID_2),
    `/contracts/${UUID_1}/renewals/${UUID_2}/respond`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_RENEWALS.CANCEL(UUID_1, UUID_2),
    `/contracts/${UUID_1}/renewals/${UUID_2}/cancel`,
  );

  // 6. termination-and-liquidation.yaml
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.NOTICES(UUID_1),
    `/contracts/${UUID_1}/termination-notices`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CREATE_LIQUIDATION(UUID_1),
    `/contracts/${UUID_1}/liquidations`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.GET_LIQUIDATION(UUID_1),
    `/contracts/${UUID_1}/liquidation`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UPDATE_LIQUIDATION(UUID_2),
    `/liquidations/${UUID_2}`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CONFIRM_LIQUIDATION(UUID_2),
    `/liquidations/${UUID_2}/confirm`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.DISPUTE_LIQUIDATION(UUID_2),
    `/liquidations/${UUID_2}/dispute`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.REFUND_PROOF(UUID_2),
    `/liquidations/${UUID_2}/refund-proof`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CONFIRM_REFUND(UUID_2),
    `/liquidations/${UUID_2}/confirm-refund`,
  );
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UNILATERAL_LIQUIDATION(UUID_1),
    `/contracts/${UUID_1}/unilateral-liquidation`,
  );
  assert.equal(ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.ADMIN_BAD_DEBTS, '/admin/bad-debts');

  // 7. residence-reports.yaml
  assert.equal(
    ENDPOINTS.RESIDENCE_REPORTS.PREVIEW(UUID_3),
    `/properties/${UUID_3}/residence-report`,
  );
  assert.equal(
    ENDPOINTS.RESIDENCE_REPORTS.EXPORT(UUID_3),
    `/properties/${UUID_3}/residence-report/export`,
  );
  assert.equal(
    ENDPOINTS.RESIDENCE_REPORTS.REMIND(UUID_3),
    `/properties/${UUID_3}/residence-report/remind`,
  );

  // Legacy endpoints untouched
  assert.equal(ENDPOINTS.LANDLORD_APPOINTMENTS.OVERVIEW, '/landlord/appointments-overview');
  assert.equal(ENDPOINTS.LANDLORD_CONTRACTS.OVERVIEW, '/landlord/contracts-overview');
  assert.equal(ENDPOINTS.LANDLORD_RESIDENTS.OVERVIEW, '/landlord/residents-overview');
});

test('Shared validators handle ISO dates, pagination max overrides, images, and safe filenames', () => {
  assert.equal(isValidIsoDate('2026-12-25'), true);
  assert.equal(isValidIsoDate('2026-02-30'), false);
  assert.equal(isValidIsoDateTimeWithOffset('2027-01-10T09:00:00+07:00'), true);
  assert.equal(isValidIsoDateTimeWithOffset('2027-01-10T09:00:00'), false);

  assert.equal(validatePagination(1, 50), null);
  assert.ok(validatePagination(1, 51));
  assert.equal(validatePagination(1, 100, 100), null);
  assert.ok(validatePagination(1, 101, 100));

  assert.equal(validateImageUploadFile(VALID_JPEG, 'Ảnh'), null);
  assert.ok(validateImageUploadFile(BAD_MIME, 'Ảnh'));
  assert.ok(validateImageUploadFile(TOO_LARGE, 'Ảnh'));

  assert.equal(
    extractSafeDownloadFilename(
      'attachment; filename="khai-bao-tam-tru-20261203.csv"',
      'fallback.csv',
    ),
    'khai-bao-tam-tru-20261203.csv',
  );
  assert.equal(
    extractSafeDownloadFilename(
      'attachment; filename="../../evil\r\n.csv"',
      'fallback.csv',
    ),
    'evil.csv',
  );
  assert.equal(extractSafeDownloadFilename(undefined, 'fallback.xlsx'), 'fallback.xlsx');
});

test('Viewing appointment validators enforce future slots >=30m apart and query keys', () => {
  const slot1 = '2030-06-01T09:00:00+07:00';
  const slot2TooClose = '2030-06-01T09:15:00+07:00';
  const slot2Valid = '2030-06-01T09:30:00+07:00';

  assert.equal(
    validateCreateViewingAppointment({
      roomId: UUID_1,
      proposedSlots: [slot1, slot2Valid],
      contactPhone: '0901234567',
      note: 'Xem buổi sáng',
    }),
    null,
  );
  assert.ok(validateCreateViewingAppointment({ roomId: BAD_UUID, proposedSlots: [slot1] }));
  assert.ok(validateCreateViewingAppointment({ roomId: UUID_1, proposedSlots: [] }));
  assert.ok(
    validateCreateViewingAppointment({
      roomId: UUID_1,
      proposedSlots: [slot1, slot2Valid, '2030-06-01T11:00:00+07:00', '2030-06-01T14:00:00+07:00'],
    }),
  );
  assert.ok(
    validateCreateViewingAppointment({ roomId: UUID_1, proposedSlots: [slot1, slot2TooClose] }),
  );
  assert.ok(validateCreateViewingAppointment({ roomId: UUID_1, proposedSlots: [slot1], contactPhone: '123' }));
  assert.ok(validateViewingReason('   '));
  assert.equal(validateViewingReason('Bận công tác đột xuất'), null);

  assert.deepEqual(
    buildViewingAppointmentsParams({ status: 'PENDING', roomId: UUID_1, page: 1, pageSize: 10 }),
    { status: 'PENDING', roomId: UUID_1, page: 1, pageSize: 10 },
  );
  assert.deepEqual(viewingAppointmentKeys.list('user-1', { status: 'PENDING' }), [
    'viewing-appointments',
    'user-1',
    'list',
    { status: 'PENDING' },
  ]);
});

test('Rental requests validators support roommateGroupId and pageSize up to 100', () => {
  assert.equal(
    validateCreateRentalRequest({
      roomId: UUID_1,
      desiredMoveInDate: '2030-07-01',
      durationMonths: 12,
      roommateGroupId: UUID_2,
    }),
    null,
  );
  assert.ok(validateCreateRentalRequest({ roomId: UUID_1, desiredMoveInDate: 'bad-date' }));
  assert.ok(validateCreateRentalRequest({ roomId: UUID_1, desiredMoveInDate: '2030-07-01', durationMonths: 61 }));
  assert.ok(validateCreateRentalRequest({ roomId: UUID_1, desiredMoveInDate: '2030-07-01', roommateGroupId: BAD_UUID }));
  assert.ok(validateRentalRejectReason(''));
  assert.equal(buildRentalRequestsParams({ page: 1, pageSize: 100 }).pageSize, 100);
  assert.throws(() => buildRentalRequestsParams({ page: 1, pageSize: 101 }));
  assert.deepEqual(rentalRequestKeys.detail('u1', UUID_1), ['rental-requests', 'u1', 'detail', UUID_1]);
});

test('Contracts & deposits validators enforce decimal regex, handover photos, and reason lengths', () => {
  assert.equal(
    validateDraftUpdate({
      startDate: '2030-01-01',
      endDate: '2030-06-01',
      serviceFees: [{ feeName: 'Rác', monthlyAmount: 50000 }],
    }),
    null,
  );
  assert.ok(
    validateDraftUpdate({
      startDate: '2030-06-01',
      endDate: '2030-05-01',
      serviceFees: [],
    }),
  );
  assert.ok(validateRevisionNote('1234'));
  assert.equal(validateRevisionNote('Cần sửa ngày bắt đầu'), null);
  assert.ok(validateCancelHoldReason('ngắn quá'));
  assert.equal(validateCancelHoldReason('Người thuê đổi kế hoạch chuyển trọ'), null);
  assert.ok(validateRejectReceiptReason('123456789'));
  assert.equal(validateRejectReceiptReason('Ảnh biên nhận mờ không rõ mã giao dịch'), null);

  assert.equal(
    validateHandoverInput({
      electricityE0: '123.5',
      waterW0: '45.125',
      electricPhoto: VALID_JPEG,
      waterPhoto: VALID_PNG,
    }),
    null,
  );
  assert.ok(
    validateHandoverInput({
      electricityE0: '123.1234',
      waterW0: '45',
      electricPhoto: VALID_JPEG,
      waterPhoto: VALID_PNG,
    }),
  );
  assert.ok(
    validateHandoverInput({
      electricityE0: '10',
      waterW0: '5',
      electricPhoto: TOO_LARGE,
      waterPhoto: VALID_PNG,
    }),
  );

  assert.equal(validateDepositReceiptInput({ amount: '2000000.00', proof: VALID_JPEG }), null);
  assert.ok(validateDepositReceiptInput({ amount: '0.00', proof: VALID_JPEG }));
  assert.ok(validateDepositReceiptInput({ amount: '2000000.123', proof: VALID_JPEG }));
  assert.deepEqual(buildContractsListParams({ status: 'ACTIVE', page: 1, pageSize: 20 }), {
    status: 'ACTIVE',
    page: 1,
    pageSize: 20,
  });
  assert.deepEqual(contractsDepositsKeys.detail('u1', UUID_1), ['contracts-deposits', 'u1', 'detail', UUID_1]);
});

test('Contract residents reject UUID identifier and validate email or VN phone', () => {
  assert.equal(validateResidentIdentifier('tenant.b@rentmate.vn'), null);
  assert.equal(validateResidentIdentifier('0901234567'), null);
  assert.ok(validateResidentIdentifier(UUID_1));
  assert.ok(validateResidentIdentifier('abc'));
  assert.deepEqual(buildResidentInvitationsParams({ status: 'PENDING', limit: 20 }), {
    status: 'PENDING',
    limit: 20,
  });
  assert.deepEqual(contractResidentKeys.contract('u1', UUID_1), [
    'contract-residents',
    'u1',
    'contract',
    UUID_1,
  ]);
});

test('Contract renewals, termination/liquidation, and residence reports enforce strict contracts', () => {
  // Renewals
  assert.equal(
    validateCreateRenewalPayload({ proposedEndDate: '2031-01-01', proposedRent: 4500000 }),
    null,
  );
  assert.ok(validateCreateRenewalPayload({ proposedEndDate: '2031-01-01', proposedRent: 0 }));
  assert.equal(validateRespondRenewalPayload({ decision: 'ACCEPTED' }), null);
  assert.deepEqual(contractRenewalKeys.list('u1', UUID_1), ['contract-renewals', 'u1', 'list', UUID_1]);

  // Termination & liquidation
  assert.equal(validateTerminationNoticePayload({ plannedMoveout: '2030-09-01' }), null);
  assert.equal(
    validateLiquidationInput({
      actualMoveout: '2030-09-01',
      finalElectricity: 200,
      finalWater: 50,
      finalElectricPhotoUrl: 'https://res.cloudinary.com/rentmate/e.jpg',
      finalWaterPhotoUrl: 'https://res.cloudinary.com/rentmate/w.jpg',
      deductions: [{ description: 'Vỡ kính cửa', amount: 300000, evidenceUrl: 'https://res.cloudinary.com/rentmate/d.jpg' }],
    }),
    null,
  );
  assert.ok(validateDisputePayload({ disputeReason: 'ngắn' }));
  assert.ok(
    validateUnilateralLiquidationPayload({
      unilateralReason: '1234567890',
      inspectionPhoto: BAD_MIME,
    }),
  );
  assert.equal(buildAdminBadDebtsParams({ page: 1, pageSize: 100 }).pageSize, 100);
  assert.deepEqual(terminationLiquidationKeys.liquidation('u1', UUID_1), [
    'termination-liquidation',
    'u1',
    'liquidation',
    UUID_1,
  ]);

  // Residence reports
  assert.deepEqual(
    buildResidenceReportQueryParams({
      roomIds: [UUID_1, UUID_2],
      newResidentsWithinDays: 30,
      onlyMissingData: true,
    }),
    {
      roomIds: `${UUID_1},${UUID_2}`,
      newResidentsWithinDays: 30,
      onlyMissingData: true,
    },
  );
  assert.throws(() => buildResidenceReportQueryParams({ roomIds: [] }));
  assert.throws(() => buildResidenceReportQueryParams({ roomIds: [BAD_UUID] }));
  assert.equal(validateExportResidenceReportPayload({ format: 'XLSX', roomIds: [UUID_1] }), null);
  assert.ok(validateExportResidenceReportPayload({ format: 'CSV', roomIds: [] }));
  assert.equal(validateRemindResidencePayload({ customMessage: 'Vui lòng bổ sung CCCD' }), null);
  assert.ok(validateRemindResidencePayload({ customMessage: '   ' }));
  assert.deepEqual(residenceReportKeys.preview('u1', UUID_3, { onlyMissingData: true }), [
    'residence-reports',
    'u1',
    'preview',
    UUID_3,
    { onlyMissingData: true },
  ]);
});
