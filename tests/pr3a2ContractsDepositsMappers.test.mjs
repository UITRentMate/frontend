import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  calculateDurationMonths,
  getDepositSubmissionState,
  mapContractDetailToConfirmation,
  mapContractDetailToView,
  mapContractDtoToListItem,
  resolveContractViewerRole,
  validateDepositAmountAgainstSnapshot,
  validateHandoverLiveForm,
} = await import('../src/features/contracts-deposits/utils/pr3a2Mappers.ts');

const CONTRACT_ID = '550e8400-e29b-41d4-a716-446655440701';
const ROOM_ID = '550e8400-e29b-41d4-a716-446655440702';
const PROP_ID = '550e8400-e29b-41d4-a716-446655440703';
const TENANT_ID = '550e8400-e29b-41d4-a716-446655440704';
const CO_RES_ID = '550e8400-e29b-41d4-a716-446655440705';

function makeBaseContract(overrides = {}) {
  return {
    id: CONTRACT_ID,
    roomId: ROOM_ID,
    tenantId: TENANT_ID,
    rentalRequestId: null,
    startDate: '2027-01-01',
    endDate: '2027-12-31',
    status: 'AWAITING_DEPOSIT',
    rentSnapshot: 3500000,
    depositSnapshot: 3500000,
    electricityRate: 3500,
    waterRate: 20000,
    holdExpiresAt: '2026-12-28T10:00:00.000Z',
    depositDeadlineAt: '2026-12-29T10:00:00.000Z',
    cancellationReason: null,
    serviceFees: [{ feeName: 'Rác', monthlyAmount: 50000 }],
    renewedFromId: null,
    pendingMoveout: false,
    depositCarried: 0,
    tenantNote: null,
    acceptedAt: '2026-12-26T09:00:00.000Z',
    activatedAt: null,
    handoverRecord: null,
    depositReceipts: [],
    residents: [
      {
        id: TENANT_ID,
        fullName: 'Nguyễn Minh An',
        avatarUrl: null,
        role: 'PRIMARY_TENANT',
        joinedAt: '2027-01-01',
      },
      {
        id: CO_RES_ID,
        fullName: 'Trần Bảo Bình',
        avatarUrl: null,
        role: 'CO_RESIDENT',
        joinedAt: '2027-01-05',
      },
    ],
    room: {
      id: ROOM_ID,
      roomCode: 'P.205',
      property: {
        id: PROP_ID,
        name: 'Nhà trọ Xanh Làng ĐH',
      },
    },
    tenant: {
      id: TENANT_ID,
      fullName: 'Nguyễn Minh An',
      avatarUrl: null,
    },
    ...overrides,
  };
}

test('getDepositSubmissionState blocks pending/expired/non-awaiting and allows resubmit after rejection', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  // Fresh AWAITING_DEPOSIT with no receipts -> allowed
  const openState = getDepositSubmissionState(makeBaseContract(), [], now);
  assert.equal(openState.canSubmit, true);
  assert.equal(openState.reason, null);
  assert.equal(openState.latestReceipt, null);

  // PENDING receipt -> blocked
  const pendingState = getDepositSubmissionState(
    makeBaseContract(),
    [
      {
        id: 'r-pending',
        contractId: CONTRACT_ID,
        amount: '3500000',
        proofUrl: 'https://example.com/p.png',
        status: 'PENDING',
        submittedAt: '2026-12-26T11:00:00.000Z',
        confirmedById: null,
        confirmedAt: null,
        rejectionReason: null,
      },
    ],
    now,
  );
  assert.equal(pendingState.canSubmit, false);
  assert.equal(pendingState.hasPendingReceipt, true);
  assert.ok(pendingState.reason);

  // REJECTED receipt within deadline -> allowed to resubmit
  const rejectedState = getDepositSubmissionState(
    makeBaseContract(),
    [
      {
        id: 'r-rejected',
        contractId: CONTRACT_ID,
        amount: '3500000',
        proofUrl: 'https://example.com/old.png',
        status: 'REJECTED',
        submittedAt: '2026-12-26T10:00:00.000Z',
        confirmedById: null,
        confirmedAt: null,
        rejectionReason: 'Ảnh bị mờ không thấy mã giao dịch',
      },
    ],
    now,
  );
  assert.equal(rejectedState.canSubmit, true);
  assert.equal(rejectedState.latestReceipt?.id, 'r-rejected');

  // Expired deadline -> blocked
  const expiredState = getDepositSubmissionState(
    makeBaseContract({ depositDeadlineAt: '2026-12-26T11:59:00.000Z' }),
    [],
    now,
  );
  assert.equal(expiredState.canSubmit, false);
  assert.equal(expiredState.isExpired, true);

  // Non-awaiting statuses -> blocked
  for (const status of ['DRAFT', 'DEPOSIT_CONFIRMED', 'ACTIVE', 'CANCELLED', 'EXPIRED']) {
    const blocked = getDepositSubmissionState(makeBaseContract({ status }), [], now);
    assert.equal(blocked.canSubmit, false, `Expected ${status} to be blocked`);
  }
});

test('validateDepositAmountAgainstSnapshot rejects below snapshot and warns above snapshot', () => {
  assert.equal(validateDepositAmountAgainstSnapshot('3500000', 3500000).error, null);
  assert.equal(validateDepositAmountAgainstSnapshot('3500000', 3500000).warning, null);
  assert.ok(validateDepositAmountAgainstSnapshot('3000000', 3500000).error);
  const higher = validateDepositAmountAgainstSnapshot('4000000', 3500000);
  assert.equal(higher.error, null);
  assert.ok(higher.warning);
  assert.ok(validateDepositAmountAgainstSnapshot('0', 3500000).error);
  assert.ok(validateDepositAmountAgainstSnapshot('abc', 3500000).error);
});

test('validateHandoverLiveForm validates E0/W0 decimals and both image files', () => {
  const validPng = { type: 'image/png', size: 512_000 };
  const tooLarge = { type: 'image/jpeg', size: 6 * 1024 * 1024 };
  const badType = { type: 'application/pdf', size: 10_000 };

  assert.equal(
    validateHandoverLiveForm({
      electricityE0: '123.5',
      waterW0: '42',
      electricPhoto: validPng,
      waterPhoto: validPng,
    }),
    null,
  );
  assert.ok(
    validateHandoverLiveForm({
      electricityE0: '-1',
      waterW0: '42',
      electricPhoto: validPng,
      waterPhoto: validPng,
    }),
  );
  assert.ok(
    validateHandoverLiveForm({
      electricityE0: '123.5',
      waterW0: '42',
      electricPhoto: tooLarge,
      waterPhoto: validPng,
    }),
  );
  assert.ok(
    validateHandoverLiveForm({
      electricityE0: '123.5',
      waterW0: '42',
      electricPhoto: validPng,
      waterPhoto: badType,
    }),
  );
});

test('contract mappers populate real room, tenant, service fees, handover, and co-residents', () => {
  assert.equal(calculateDurationMonths('2027-01-01', '2027-12-31'), 12);
  assert.equal(calculateDurationMonths('2027-01-01', '2027-06-30'), 6);

  const listItem = mapContractDtoToListItem(
    makeBaseContract({ status: 'PENDING_TENANT_CONFIRMATION' }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(listItem.roomTitle, 'Phòng P.205');
  assert.equal(listItem.address, 'Nhà trọ Xanh Làng ĐH');
  assert.equal(listItem.viewerRole, 'PRIMARY_TENANT');
  assert.equal(listItem.requiresTenantReview, true);
  assert.equal(listItem.monthlyRent, 3500000);

  const coResItem = mapContractDtoToListItem(makeBaseContract(), CO_RES_ID, 'tenant');
  assert.equal(coResItem.viewerRole, 'CO_RESIDENT');

  const confirmation = mapContractDetailToConfirmation(
    makeBaseContract({ status: 'PENDING_TENANT_CONFIRMATION' }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(confirmation.room.roomCode, 'P.205');
  assert.equal(confirmation.leaseSummary.fixedServiceFeeTotal, 50000);
  assert.equal(confirmation.leaseSummary.coResidentNames.length, 1);
  assert.equal(confirmation.initialMeters.electricityRatePerKwh, 3500);

  const view = mapContractDetailToView(
    makeBaseContract({
      status: 'ACTIVE',
      activatedAt: '2027-01-01T00:00:00.000Z',
      handoverRecord: {
        id: 'hr-1',
        contractId: CONTRACT_ID,
        handoverAt: '2026-12-30T08:00:00.000Z',
        electricityE0: 1450,
        waterW0: 48,
        electricPhotoUrl: 'https://example.com/e0.jpg',
        waterPhotoUrl: 'https://example.com/w0.jpg',
      },
    }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(view.financials.depositStatus, 'COLLECTED');
  assert.equal(view.handoverMeters?.electricityInitialKwh, 1450);
  assert.equal(view.handoverMeters?.waterInitialM3, 48);
  assert.equal(view.coResidents.length, 1);
  assert.equal(view.coResidents[0].name, 'Trần Bảo Bình');
  assert.equal(view.landlord.isIdentityVerified, false);

  // Least-privilege viewer role fallback + deposit upload gating
  assert.equal(resolveContractViewerRole(makeBaseContract(), undefined, undefined), 'CO_RESIDENT');
  assert.equal(resolveContractViewerRole(makeBaseContract(), 'other-user', 'tenant'), 'CO_RESIDENT');
  assert.equal(resolveContractViewerRole(makeBaseContract(), 'any-user', 'landlord'), 'LANDLORD');
  assert.equal(
    getDepositSubmissionState(
      makeBaseContract(),
      [],
      new Date('2026-12-26T12:00:00.000Z'),
      'LANDLORD',
    ).canSubmit,
    false,
  );
  assert.equal(
    getDepositSubmissionState(
      makeBaseContract(),
      [],
      new Date('2026-12-26T12:00:00.000Z'),
      'CO_RESIDENT',
    ).canSubmit,
    false,
  );

  // Cancelled/Expired with no confirmed deposit must not claim refund occurred
  const cancelledNoDeposit = mapContractDtoToListItem(
    makeBaseContract({ status: 'CANCELLED', depositReceipts: [] }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(cancelledNoDeposit.depositSummaryMode, 'CLOSED_NO_DEPOSIT');
  const cancelledView = mapContractDetailToView(
    makeBaseContract({ status: 'CANCELLED', depositReceipts: [] }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(cancelledView.financials.depositStatus, 'AWAITING_DEPOSIT');

  // Unrecorded handover returns null meters (never fake 0)
  assert.equal(confirmation.initialMeters.electricityInitialKwh, null);
  assert.equal(confirmation.initialMeters.waterInitialM3, null);

  // Vietnam (+07:00) date conversion for activatedAt (2026-12-31T18:00:00Z == 2027-01-01 01:00 ICT)
  const tzView = mapContractDetailToView(
    makeBaseContract({
      status: 'ACTIVE',
      activatedAt: '2026-12-31T18:00:00.000Z',
    }),
    TENANT_ID,
    'tenant',
  );
  assert.equal(tzView.leaseTerms.paperSignedDate, '2027-01-01');
});
