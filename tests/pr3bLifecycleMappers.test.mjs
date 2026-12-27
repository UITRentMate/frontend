import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  dmyToIsoDate,
  formatResidenceMissingFieldLabel,
  getLiquidationActionState,
  getLiquidationStatusLabelVi,
  getRenewalActionState,
  isoDateToDmy,
  mapResidenceRowToCt01Preview,
  toIctDateIso,
} = await import('../src/features/contracts-deposits/utils/pr3bLifecycleMappers.ts');
const { ENDPOINTS } = await import('../src/api/endpoints.ts');

const CONTRACT_ID = '550e8400-e29b-41d4-a716-446655440801';
const LANDLORD_ID = '550e8400-e29b-41d4-a716-446655440802';
const TENANT_ID = '550e8400-e29b-41d4-a716-446655440803';
const RENEWAL_ID = '550e8400-e29b-41d4-a716-446655440804';
const LIQ_ID = '550e8400-e29b-41d4-a716-446655440805';

test('liquidation evidence endpoint and ICT date helpers behave strictly', () => {
  assert.equal(
    ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UPLOAD_EVIDENCE(CONTRACT_ID),
    `/contracts/${CONTRACT_ID}/liquidation-evidence`,
  );
  assert.equal(toIctDateIso('2026-12-31T18:00:00.000Z'), '2027-01-01');
  assert.equal(isoDateToDmy('2027-01-05'), '05/01/2027');
  assert.equal(dmyToIsoDate('05/01/2027'), '2027-01-05');
  assert.equal(dmyToIsoDate('31/02/2027'), null);
  assert.equal(dmyToIsoDate('invalid'), null);
});

test('getRenewalActionState enforces ACTIVE, no duplicate PENDING, and actor rules', () => {
  // Non-ACTIVE (DRAFT/EXPIRED) or pendingMoveout cannot create renewal
  const draftState = getRenewalActionState('DRAFT', [], 'PRIMARY_TENANT', TENANT_ID);
  assert.equal(draftState.canCreate, false);
  assert.equal(getRenewalActionState('EXPIRED', [], 'LANDLORD', LANDLORD_ID).canCreate, false);
  assert.equal(
    getRenewalActionState('ACTIVE', [], 'PRIMARY_TENANT', TENANT_ID, true).canCreate,
    false,
  );

  // ACTIVE with no renewals -> both primary tenant and landlord can create
  assert.equal(getRenewalActionState('ACTIVE', [], 'PRIMARY_TENANT', TENANT_ID).canCreate, true);
  assert.equal(getRenewalActionState('ACTIVE', [], 'LANDLORD', LANDLORD_ID).canCreate, true);
  assert.equal(getRenewalActionState('ACTIVE', [], 'CO_RESIDENT', 'other').canCreate, false);

  // PENDING created by tenant -> landlord responds, tenant cancels, neither creates duplicate
  const pendingFromTenant = [
    {
      id: RENEWAL_ID,
      contractId: CONTRACT_ID,
      requestedById: TENANT_ID,
      respondedById: null,
      proposedEndDate: '2028-01-01',
      proposedRent: null,
      note: null,
      responseNote: null,
      status: 'PENDING',
      acceptedAt: null,
      respondedAt: null,
      createdAt: '2026-12-20T00:00:00.000Z',
    },
  ];
  const tenantPending = getRenewalActionState('ACTIVE', pendingFromTenant, 'PRIMARY_TENANT', TENANT_ID);
  assert.equal(tenantPending.canCreate, false);
  assert.equal(tenantPending.canCancelRenewalId, RENEWAL_ID);
  assert.equal(tenantPending.canRespondRenewalId, null);

  const landlordPending = getRenewalActionState('ACTIVE', pendingFromTenant, 'LANDLORD', LANDLORD_ID);
  assert.equal(landlordPending.canCreate, false);
  assert.equal(landlordPending.canRespondRenewalId, RENEWAL_ID);
  assert.equal(landlordPending.canCancelRenewalId, null);
});

test('getLiquidationActionState pins finalBalance sign convention, 5-day unilateral wait, and fail-closed roles', () => {
  const before5Days = new Date('2026-12-29T00:00:00.000Z');
  const after5Days = new Date('2026-12-31T00:00:00.000Z');
  const baseLiq = {
    id: LIQ_ID,
    contractId: CONTRACT_ID,
    invoiceId: 'inv-1',
    actualMoveout: '2026-12-25',
    depositCredit: 3500000,
    finalBalance: -1500000, // negative = refund owed to tenant!
    status: 'PENDING_TENANT_CONFIRMATION',
    targetRoomStatus: 'VACANT',
    responseDeadline: '2026-12-30T00:00:00.000Z',
    inspectionUrl: null,
    unilateralReason: null,
    refundProofUrl: null,
    refundConfirmedAt: null,
    disputeReason: null,
    disputeEvidenceUrl: null,
    finalizedAt: null,
    createdAt: '2026-12-25T00:00:00.000Z',
    updatedAt: '2026-12-25T00:00:00.000Z',
  };

  // CO_RESIDENT is strictly read-only
  const coRes = getLiquidationActionState('ACTIVE', baseLiq, 'CO_RESIDENT', after5Days);
  assert.equal(coRes.canConfirm, false);
  assert.equal(coRes.canDispute, false);
  assert.equal(coRes.canUploadRefundProof, false);
  assert.equal(coRes.canUnilateralLiquidate, false);

  // Before 5 days -> landlord cannot unilaterally liquidate yet
  const landlordEarly = getLiquidationActionState('ACTIVE', baseLiq, 'LANDLORD', before5Days);
  assert.equal(landlordEarly.canUnilateralLiquidate, false);
  // At/after 5 days -> eligible
  const landlordLate = getLiquidationActionState('ACTIVE', baseLiq, 'LANDLORD', after5Days);
  assert.equal(landlordLate.canUnilateralLiquidate, true);

  // AWAITING_REFUND (finalBalance < 0) -> landlord uploads refundProof
  const refundState = getLiquidationActionState(
    'LIQUIDATING',
    { ...baseLiq, status: 'AWAITING_REFUND', finalBalance: -1500000 },
    'LANDLORD',
    before5Days,
  );
  assert.equal(refundState.canUploadRefundProof, true);

  // AWAITING_PAYMENT (finalBalance > 0) -> tenant owes money, NO refundProof upload
  const owedState = getLiquidationActionState(
    'LIQUIDATING',
    { ...baseLiq, status: 'AWAITING_PAYMENT', finalBalance: 800000 },
    'LANDLORD',
    before5Days,
  );
  assert.equal(owedState.canUploadRefundProof, false);
  assert.equal(owedState.canConfirm, false);
  assert.equal(owedState.canDispute, false);
  assert.equal(owedState.canConfirmRefund, false);
  assert.equal(owedState.tenantOwesAmount, 800000);
  assert.equal(owedState.refundToTenantAmount, 0);
  assert.equal(getLiquidationStatusLabelVi('AWAITING_PAYMENT'), 'Chờ người thuê thanh toán bù');

  // AWAITING_REFUND_CONFIRMATION -> tenant confirms refund received
  const tenantConfirmRefund = getLiquidationActionState(
    'LIQUIDATING',
    { ...baseLiq, status: 'AWAITING_REFUND_CONFIRMATION', finalBalance: -1500000 },
    'PRIMARY_TENANT',
    before5Days,
  );
  assert.equal(tenantConfirmRefund.canConfirmRefund, true);
  assert.equal(tenantConfirmRefund.refundToTenantAmount, 1500000);
});

test('residence helpers map missing field labels and preserve nulls honestly', () => {
  assert.equal(formatResidenceMissingFieldLabel('idCardNumber'), 'Số CCCD');
  assert.equal(formatResidenceMissingFieldLabel('address'), 'Địa chỉ thường trú');
  const ct01 = mapResidenceRowToCt01Preview({
    userId: TENANT_ID,
    contractId: CONTRACT_ID,
    contractStatus: 'ACTIVE',
    roomId: 'r-1',
    roomCode: 'P.101',
    residentRole: 'CONTRACT_HOLDER',
    fullName: 'Nguyễn Văn A',
    phone: '0901234567',
    dateOfBirth: null,
    idCardNumber: null,
    idCardIssuedDate: null,
    idCardIssuedPlace: null,
    address: null,
    moveInDate: '2026-10-01',
    missingFields: ['idCardNumber', 'dateOfBirth', 'address'],
    isComplete: false,
  });
  assert.equal(ct01.idCardNumber, 'Chưa cập nhật');
  assert.equal(ct01.dateOfBirth, 'Chưa cập nhật');
  assert.equal(ct01.isComplete, false);
});
