import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  buildInvoicesListParams,
} = await import('../src/features/meters-invoices/utils/validation.ts');
const {
  canSubmitInvoicePaymentProof,
  computeInvoiceBreakdown,
  formatBillingMonthVi,
  getDebtBadgeState,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
  getPaymentProofStatusLabelVi,
  resolveInvoiceViewerRole,
  validatePartialProofAmount,
} = await import('../src/features/meters-invoices/utils/pr4aBillingMappers.ts');

test('ENDPOINTS expose flat payment proofs and remind debt routes', () => {
  assert.equal(ENDPOINTS.INVOICE_PAYMENTS_DEBTS.FLAT_PAYMENT_PROOFS, '/payment-proofs');
  assert.equal(
    ENDPOINTS.INVOICE_PAYMENTS_DEBTS.REMIND_DEBT('550e8400-e29b-41d4-a716-446655440000'),
    '/debts/550e8400-e29b-41d4-a716-446655440000/remind',
  );
});

test('buildInvoicesListParams trims search and drops blank search', () => {
  assert.deepEqual(buildInvoicesListParams({ search: '  P101  ' }), { search: 'P101' });
  assert.deepEqual(buildInvoicesListParams({ search: '   ' }), {});
  assert.throws(() => buildInvoicesListParams({ search: 'a'.repeat(101) }));
});

test('Vietnamese label mappers cover invoice, type, and proof statuses', () => {
  assert.equal(getInvoiceStatusLabelVi('DRAFT'), 'Bản nháp');
  assert.equal(getInvoiceStatusLabelVi('ISSUED'), 'Chờ thanh toán');
  assert.equal(getInvoiceStatusLabelVi('PARTIALLY_PAID'), 'Đã trả một phần');
  assert.equal(getInvoiceStatusLabelVi('PAID'), 'Đã thanh toán');
  assert.equal(getInvoiceStatusLabelVi('OVERDUE'), 'Quá hạn');
  assert.equal(getInvoiceStatusLabelVi('CANCELLED'), 'Đã hủy');

  assert.equal(getInvoiceTypeLabelVi('MONTHLY'), 'Hàng tháng');
  assert.equal(getInvoiceTypeLabelVi('ADJUSTMENT'), 'Điều chỉnh');
  assert.equal(getInvoiceTypeLabelVi('LIQUIDATION'), 'Thanh lý');

  assert.equal(getPaymentProofStatusLabelVi('PENDING'), 'Chờ đối soát');
  assert.equal(getPaymentProofStatusLabelVi('CONFIRMED'), 'Đã xác nhận');
  assert.equal(getPaymentProofStatusLabelVi('REJECTED'), 'Đã từ chối');
});

test('computeInvoiceBreakdown includes lateFee and clamps remainingAmount at >= 0', () => {
  assert.deepEqual(
    computeInvoiceBreakdown({
      baseAmount: 3000000,
      oldDebt: 200000,
      lateFee: 100000,
      paidAmount: 500000,
      totalAmount: 3200000,
    }),
    {
      baseAmount: 3000000,
      oldDebt: 200000,
      lateFee: 100000,
      totalWithLateFee: 3300000,
      paidAmount: 500000,
      remainingAmount: 2800000,
    },
  );

  assert.equal(
    computeInvoiceBreakdown({
      baseAmount: 1000000,
      oldDebt: 0,
      lateFee: 0,
      paidAmount: 1200000,
      totalAmount: 1000000,
    }).remainingAmount,
    0,
  );

  assert.equal(
    computeInvoiceBreakdown({
      status: 'PAID',
      baseAmount: 1000000,
      oldDebt: 0,
      lateFee: 50000,
      paidAmount: 1000000,
      totalAmount: 1000000,
    }).remainingAmount,
    0,
  );

  assert.equal(
    computeInvoiceBreakdown({
      status: 'CANCELLED',
      baseAmount: 1000000,
      oldDebt: 200000,
      lateFee: 50000,
      paidAmount: 0,
      totalAmount: 1200000,
    }).remainingAmount,
    0,
  );
});

test('canSubmitInvoicePaymentProof enforces PRIMARY_TENANT, payable statuses, balance, and no PENDING proof', () => {
  const base = {
    status: 'ISSUED',
    remainingAmount: 1000000,
    paymentProofs: [],
  };

  assert.equal(canSubmitInvoicePaymentProof(base, 'PRIMARY_TENANT'), true);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, status: 'PARTIALLY_PAID' }, 'PRIMARY_TENANT'), true);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, status: 'OVERDUE' }, 'PRIMARY_TENANT'), true);

  assert.equal(canSubmitInvoicePaymentProof(base, 'CO_RESIDENT'), false);
  assert.equal(canSubmitInvoicePaymentProof(base, 'LANDLORD'), false);
  assert.equal(canSubmitInvoicePaymentProof(base, 'NONE'), false);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, status: 'DRAFT' }, 'PRIMARY_TENANT'), false);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, status: 'PAID' }, 'PRIMARY_TENANT'), false);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, status: 'CANCELLED' }, 'PRIMARY_TENANT'), false);
  assert.equal(canSubmitInvoicePaymentProof({ ...base, remainingAmount: 0 }, 'PRIMARY_TENANT'), false);
  assert.equal(
    canSubmitInvoicePaymentProof(
      { ...base, paymentProofs: [{ status: 'PENDING' }] },
      'PRIMARY_TENANT',
    ),
    false,
  );
  assert.equal(
    canSubmitInvoicePaymentProof(
      { ...base, paymentProofs: [{ status: 'REJECTED' }] },
      'PRIMARY_TENANT',
    ),
    true,
  );
});

test('validatePartialProofAmount enforces positive, <= 2 decimals, and <= remainingAmount', () => {
  assert.ok(validatePartialProofAmount('', 500000));
  assert.ok(validatePartialProofAmount('0', 500000));
  assert.ok(validatePartialProofAmount('-5', 500000));
  assert.ok(validatePartialProofAmount('100.123', 500000));
  assert.ok(validatePartialProofAmount('500001', 500000));
  assert.equal(validatePartialProofAmount('500000', 500000), null);
  assert.equal(validatePartialProofAmount('500000.50', 500000.5), null);
  assert.equal(validatePartialProofAmount(' 150000 ', 500000), null);
});

test('formatBillingMonthVi handles YYYY-MM and YYYY-MM-DD without timezone shift', () => {
  assert.equal(formatBillingMonthVi('2026-12'), '12/2026');
  assert.equal(formatBillingMonthVi('2026-12-01'), '12/2026');
  assert.equal(formatBillingMonthVi('2026-01-01T00:00:00.000Z'), '01/2026');
  assert.equal(formatBillingMonthVi(null), '—');
  assert.equal(formatBillingMonthVi(''), '—');
});

test('getDebtBadgeState prioritizes BAD_DEBT over OVERDUE', () => {
  assert.equal(
    getDebtBadgeState({ status: 'OVERDUE', isBadDebtEligible: true, overdueDays: 5 }),
    'BAD_DEBT',
  );
  assert.equal(
    getDebtBadgeState({ status: 'OVERDUE', isBadDebtEligible: false, overdueDays: 2 }),
    'OVERDUE',
  );
  assert.equal(
    getDebtBadgeState({ status: 'PARTIALLY_PAID', isBadDebtEligible: false, overdueDays: 0 }),
    'PARTIALLY_PAID',
  );
  assert.equal(
    getDebtBadgeState({ status: 'ISSUED', isBadDebtEligible: false, overdueDays: 0 }),
    'ISSUED',
  );
});

test('resolveInvoiceViewerRole fails closed when user or contract is missing', () => {
  const contract = {
    tenantId: 'u-primary',
    residents: [
      { id: 'u-primary', role: 'PRIMARY_TENANT' },
      { id: 'u-co', role: 'CO_RESIDENT' },
    ],
  };
  assert.equal(resolveInvoiceViewerRole(null, contract), 'NONE');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-primary', role: 'TENANT' }, null), 'NONE');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-ll', role: 'LANDLORD' }, contract), 'LANDLORD');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-ll', role: 'landlord' }, contract), 'LANDLORD');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-primary', role: 'TENANT' }, contract), 'PRIMARY_TENANT');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-co', role: 'TENANT' }, contract), 'CO_RESIDENT');
  assert.equal(resolveInvoiceViewerRole({ id: 'u-other', role: 'TENANT' }, contract), 'NONE');
});
