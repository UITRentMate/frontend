import assert from 'node:assert';
import {
  parseDate,
  formatDateToDMY,
  validateTourDate,
  validateSlotSelection,
  generateDynamicDateOptions,
} from '../src/features/schedule-tour/utils/validation.ts';
import {
  validateMoveInDate,
  validateTenantCount,
} from '../src/features/rental-request/utils/validation.ts';
import {
  validateBookingConfirmationTerms,
  calculateMonthlyFixedTotal as calculateConfirmationMonthlyFixedTotal,
} from '../src/features/booking-confirmation/utils/validation.ts';
import {
  calculateMonthlyFixedTotal as calculateDetailMonthlyFixedTotal,
  canProceedDepositPayment,
} from '../src/features/booking-detail/utils/validation.ts';
import {
  validatePaymentMethod,
  canSubmitDepositPayment,
} from '../src/features/deposit-payment/utils/validation.ts';
import {
  calculateServiceFeesTotal,
  calculateContractMonthlyFixedTotal,
  formatMeterIndex,
  formatPartyInitials,
  formatCoResidentCountLabel,
  canMutateContractLifecycle,
  canRequestContractTermination,
  isWithinRenewalWindow,
  canConfirmPendingContract,
} from '../src/features/contract-detail/utils/validation.ts';

import {
  isValidContractStatusFilter,
  normalizeContractSearch,
  matchesContractStatusFilter,
  filterAndPaginateContracts,
  formatPaginationRange,
  resolveContractDepositMode,
  requiresContractTenantReview,
  buildPaginationItems,
  CONTRACTS_PAGE_SIZE,
} from '../src/features/contracts/utils/validation.ts';
import { MOCK_CONTRACTS } from '../src/features/contracts/services/mockData.ts';

import {
  isValidBillingMonth,
  formatBillingMonthLabel,
  calculatePayableTotal,
  formatMeterNumber,
} from '../src/utils/invoiceFormatters.ts';

import {
  INVOICES_PAGE_SIZE,
  isValidInvoiceStatusFilter,
  normalizeInvoiceSearch,
  canPayInvoice,
  getInvoicePayActionLabel,
  formatInvoiceTimelineText,
  filterAndPaginateInvoices,
  formatInvoicePaginationRange,
  buildInvoicePaginationItems,
} from '../src/features/invoices/utils/validation.ts';
import { MOCK_INVOICES } from '../src/features/invoices/services/mockData.ts';

import {
  clampWaterViolationLevel,
  hasPendingFullPaymentProof,
  getInvoicePaymentActionState,
  formatPaymentStatusBoxSummary,
} from '../src/features/invoice-detail/utils/validation.ts';
import { MOCK_INVOICE_DETAILS_BY_ID } from '../src/features/invoice-detail/services/mockData.ts';

import {
  formatRawTransferAmount,
  formatTransferContent,
  buildSafeZaloUrl,
  formatRoomContractLabel,
  formatDueDateWithOverdue,
  resolveInvoicePaymentAccessState,
} from '../src/features/invoice-payment/utils/validation.ts';
import { MOCK_INVOICE_PAYMENTS_BY_ID } from '../src/features/invoice-payment/services/mockData.ts';

import {
  PAYMENT_HISTORY_PAGE_SIZE,
  isValidPaymentHistoryStatusFilter,
  normalizePaymentHistorySearch,
  formatPeriodShortLabel,
  parseSubmittedAtParts,
  getEffectiveTransactionAmount,
  calculatePaymentHistorySummary,
  extractAvailablePaymentPeriods,
  filterAndPaginatePaymentHistory,
} from '../src/features/payment-history/utils/validation.ts';
import { MOCK_PAYMENT_HISTORY_RECORDS } from '../src/features/payment-history/services/mockData.ts';

import {
  canActOnContractConfirmation,
  validateContractConfirmationCheck,
  validateContractRevisionNote,
  formatOccupantCountLabel,
  formatConfirmationMeterReading,
} from '../src/features/contract-confirmation/utils/validation.ts';

import {
  parseRenewalDMYDate,
  addMonthsToDMYDate,
  validateProposedRenewalEndDate,
  calculateEstimatedRenewalDuration,
  validateRenewalNote,
  getRenewalIneligibleReason,
} from '../src/features/contract-renewal/utils/validation.ts';

import {
  parseTerminationDMYDate,
  addDaysToDMY,
  validatePlannedMoveoutDate,
  isShortNoticeMoveout,
  validateTerminationNote,
  getTerminationIneligibleReason,
} from '../src/features/contract-termination/utils/validation.ts';

import {
  padTwoDigits,
  resolveTotalOccupants,
  formatOccupancyLimitLabel,
  formatOccupancyBreakdownLabel,
  formatCoResidentCountBadge,
} from '../src/features/co-residents/utils/validation.ts';

import {
  formatMemberInitials,
  maskContactPhone,
  parseCoResidentDMYDate,
  formatJoinedDateLabel,
} from '../src/utils/coResidentFormatters.ts';

import {
  extractCoResidentErrorStatus,
  isCoResidentAccessDeniedError,
  isCoResidentNotFoundError,
  resolveAuthorityScopeLabel,
  FALLBACK_AUTHORITY_SCOPE,
} from '../src/features/co-resident-detail/utils/validation.ts';

console.log(
  '🧪 Running Schedule Tour, Rental Request, Booking Confirmation, Booking Detail & Deposit Payment validation unit tests...'
);

// 1. parseDate tests
const valid = parseDate('25/12/2026');
assert(valid !== null, 'Should parse valid date');
assert.strictEqual(valid.getDate(), 25);
assert.strictEqual(valid.getMonth(), 11);
assert.strictEqual(valid.getFullYear(), 2026);

const invalidLeap = parseDate('29/02/2025');
assert.strictEqual(invalidLeap, null, 'Should reject 29/02 in non-leap year');

const invalidFormat = parseDate('2026-12-25');
assert.strictEqual(invalidFormat, null, 'Should reject non DD/MM/YYYY format');

const invalidAlphanumeric = parseDate('25abc/12/2026');
assert.strictEqual(invalidAlphanumeric, null, 'Should reject non-numeric day/month/year segments');

const invalidFebDay = parseDate('31/02/2026');
assert.strictEqual(invalidFebDay, null, 'Should reject impossible calendar dates like 31/02');

// 2. formatDateToDMY tests
const testDate = new Date(2026, 9, 24);
assert.strictEqual(formatDateToDMY(testDate), '24/10/2026');

// 3. validateTourDate tests
const emptyDateErr = validateTourDate('');
assert.strictEqual(emptyDateErr, 'Vui lòng chọn hoặc nhập ngày muốn xem phòng.');

const invalidTextDateErr = validateTourDate('abc');
assert.strictEqual(
  invalidTextDateErr,
  'Ngày xem phòng không hợp lệ (định dạng chuẩn: DD/MM/YYYY).'
);

const pastDateErr = validateTourDate('01/01/2020');
assert.strictEqual(pastDateErr, 'Ngày xem phòng không thể là ngày trong quá khứ.');

const futureYear = new Date().getFullYear() + 1;
const validFutureDate = `10/10/${futureYear}`;
const validErr = validateTourDate(validFutureDate);
assert.strictEqual(validErr, null, 'Should accept valid future date');

// 4. validateSlotSelection tests
const emptySlotsErr = validateSlotSelection([]);
assert.strictEqual(emptySlotsErr, 'Vui lòng chọn ít nhất 1 khung giờ xem phòng.');

const exceedSlotsErr = validateSlotSelection(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
assert.strictEqual(exceedSlotsErr, 'Bạn chỉ có thể chọn tối đa 3 khung giờ xem phòng.');

const validSlotsErr = validateSlotSelection(['slot-1', 'slot-2']);
assert.strictEqual(validSlotsErr, null, 'Should accept 1 to 3 valid slots');

// 5. generateDynamicDateOptions tests
const opts = generateDynamicDateOptions();
assert.strictEqual(opts.length, 4, 'Should generate 4 dynamic date options');
assert(opts[0].dateValue.length > 0, 'First option should have non-empty dateValue');
assert.strictEqual(opts[0].label, 'HÔM NAY', 'First option should be HÔM NAY');
assert.strictEqual(opts[1].label, 'NGÀY MAI', 'Second option should be NGÀY MAI');
for (let i = 2; i < opts.length; i++) {
  const parsedOpt = parseDate(opts[i].dateValue);
  assert(parsedOpt !== null, `Option ${i} should have valid dateValue`);
  const isWeekend = parsedOpt.getDay() === 0 || parsedOpt.getDay() === 6;
  if (isWeekend) {
    assert.strictEqual(opts[i].label, 'CUỐI TUẦN', `Weekend option ${i} should be labeled CUỐI TUẦN`);
  } else {
    assert.notStrictEqual(opts[i].label, 'CUỐI TUẦN', `Weekday option ${i} should not be labeled CUỐI TUẦN`);
  }
}

// 6. Rental Request validation tests
const emptyMoveInErr = validateMoveInDate('');
assert.strictEqual(emptyMoveInErr, 'Vui lòng nhập ngày dự kiến dọn vào ở.');

const pastMoveInErr = validateMoveInDate('01/01/2020');
assert.strictEqual(pastMoveInErr, 'Ngày dự kiến vào ở không thể là ngày trong quá khứ.');

const validMoveInDate = `01/01/${futureYear}`;
const validMoveInErr = validateMoveInDate(validMoveInDate);
assert.strictEqual(validMoveInErr, null, 'Should accept future valid date');

const zeroTenantErr = validateTenantCount(0, 4);
assert.strictEqual(zeroTenantErr, 'Số người ở tối thiểu là 1 người.');

const exceedTenantErr = validateTenantCount(5, 4);
assert.strictEqual(exceedTenantErr, 'Số người ở vượt quá giới hạn cho phép (tối đa 4 người).');

const validTenant = validateTenantCount(2, 4);
assert.strictEqual(validTenant, null, 'Should accept valid tenant count within room capacity');

// 7. Booking Confirmation validation tests
const unconfirmedTermsErr = validateBookingConfirmationTerms(false);
assert.strictEqual(
  unconfirmedTermsErr,
  'Vui lòng kiểm tra thông tin và tích xác nhận trước khi tiếp tục thanh toán.'
);

const confirmedTermsErr = validateBookingConfirmationTerms(true);
assert.strictEqual(confirmedTermsErr, null, 'Should accept confirmed booking terms');

assert.strictEqual(calculateConfirmationMonthlyFixedTotal(4500000, 150000), 4650000);
assert.strictEqual(calculateConfirmationMonthlyFixedTotal(Number.NaN, 150000), 150000);

// 8. Booking Detail validation & cost helpers
assert.strictEqual(calculateDetailMonthlyFixedTotal(4500000, 150000), 4650000);
assert.strictEqual(calculateDetailMonthlyFixedTotal(Number.NaN, 150000), 150000);
assert.strictEqual(calculateDetailMonthlyFixedTotal(-100, 150000), 150000);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', false), true);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', false, 4500000), true);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', true), false);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', false, 0), false);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', false, -500), false);
assert.strictEqual(canProceedDepositPayment('AWAITING_PAYMENT', false, Number.NaN), false);
assert.strictEqual(canProceedDepositPayment('PAID', false), false);
assert.strictEqual(canProceedDepositPayment('EXPIRED', false), false);

// 9. Deposit Payment validation tests
assert.strictEqual(validatePaymentMethod('VNPAY'), null, 'Should accept VNPAY');
assert.strictEqual(validatePaymentMethod('MOMO'), null, 'Should accept MOMO');
assert.strictEqual(
  validatePaymentMethod('CASH'),
  'Vui lòng chọn cổng thanh toán hợp lệ (VNPAY hoặc MoMo).'
);
assert.strictEqual(
  validatePaymentMethod(null),
  'Vui lòng chọn cổng thanh toán hợp lệ (VNPAY hoặc MoMo).'
);
assert.strictEqual(canSubmitDepositPayment('VNPAY', false, 4500000), true);
assert.strictEqual(canSubmitDepositPayment('MOMO', true, 4500000), false);
assert.strictEqual(canSubmitDepositPayment('VNPAY', false, 0), false);
assert.strictEqual(canSubmitDepositPayment('VNPAY', false, Number.NaN), false);
assert.strictEqual(canSubmitDepositPayment(null, false, 4500000), false);

// 10. Contract Detail validation & calculation tests
assert.strictEqual(
  calculateServiceFeesTotal([
    { id: '1', name: 'Vệ sinh', amount: 150000 },
    { id: '2', name: 'Gửi xe', amount: 100000 },
    { id: '3', name: 'Lỗi', amount: -50000 },
  ]),
  250000
);
assert.strictEqual(
  calculateContractMonthlyFixedTotal(4500000, [{ id: '1', name: 'Vệ sinh', amount: 150000 }]),
  4650000
);
assert.strictEqual(calculateContractMonthlyFixedTotal(Number.NaN, []), 0);
assert.strictEqual(formatMeterIndex(1420), '1.420');
assert.strictEqual(formatMeterIndex(85), '85');
assert.strictEqual(formatMeterIndex(-10), '0');
assert.strictEqual(formatPartyInitials('Nguyễn Văn An'), 'NVA');
assert.strictEqual(formatPartyInitials('   '), 'RM');
assert.strictEqual(formatCoResidentCountLabel(0), 'Chưa có người ở cùng');
assert.strictEqual(formatCoResidentCountLabel(1), '01 người ở cùng');
assert.strictEqual(formatCoResidentCountLabel(12), '12 người ở cùng');
assert.strictEqual(canMutateContractLifecycle('PRIMARY_TENANT', 'ACTIVE'), true);
assert.strictEqual(canMutateContractLifecycle('CO_RESIDENT', 'ACTIVE'), false);
assert.strictEqual(canMutateContractLifecycle('PRIMARY_TENANT', 'TERMINATED'), false);
assert.strictEqual(isWithinRenewalWindow(25, 30), true);
assert.strictEqual(isWithinRenewalWindow(300, 30), false);
assert.strictEqual(isWithinRenewalWindow(null, 30), false);
assert.strictEqual(canConfirmPendingContract('PRIMARY_TENANT', 'PENDING_TENANT_CONFIRMATION'), true);
assert.strictEqual(canConfirmPendingContract('CO_RESIDENT', 'PENDING_TENANT_CONFIRMATION'), false);
assert.strictEqual(canMutateContractLifecycle('LANDLORD', 'ACTIVE'), false);
assert.strictEqual(canRequestContractTermination('PRIMARY_TENANT', 'ACTIVE'), true);
assert.strictEqual(canRequestContractTermination('PRIMARY_TENANT', 'EXPIRED'), true);
assert.strictEqual(canRequestContractTermination('PRIMARY_TENANT', 'TERMINATED'), false);
assert.strictEqual(canRequestContractTermination('CO_RESIDENT', 'EXPIRED'), false);
assert.strictEqual(canRequestContractTermination('LANDLORD', 'ACTIVE'), false);
assert.strictEqual(canConfirmPendingContract('LANDLORD', 'PENDING_TENANT_CONFIRMATION'), false);

// 10. Contracts validation, filter & pagination tests
assert.strictEqual(isValidContractStatusFilter('ALL'), true);
assert.strictEqual(isValidContractStatusFilter('ACTIVE'), true);
assert.strictEqual(isValidContractStatusFilter('INVALID_STATUS'), false);
assert.strictEqual(normalizeContractSearch('  RM-CTR-001   AG-302  '), 'RM-CTR-001 AG-302');
assert.strictEqual(matchesContractStatusFilter('AWAITING_DEPOSIT', 'DEPOSIT_CONFIRMED'), true);
assert.strictEqual(matchesContractStatusFilter('DRAFT', 'PENDING_TENANT_CONFIRMATION'), true);
assert.strictEqual(matchesContractStatusFilter('LIQUIDATING', 'TERMINATED'), true);
assert.strictEqual(matchesContractStatusFilter('CANCELLED', 'ACTIVE'), false);

const pagedContracts = filterAndPaginateContracts(MOCK_CONTRACTS, { page: 2, limit: 2 });
assert.strictEqual(pagedContracts.total, 6);
assert.strictEqual(pagedContracts.items.length, 2);
assert.strictEqual(pagedContracts.items[0].contractCode, 'RM-CTR-003');

const emptyFiltered = filterAndPaginateContracts(MOCK_CONTRACTS, {
  status: 'ACTIVE',
  search: 'khong-ton-tai',
});
assert.strictEqual(emptyFiltered.total, 0);
assert.strictEqual(emptyFiltered.items.length, 0);

assert.deepStrictEqual(formatPaginationRange(1, 6, 6), { start: 1, end: 6, totalPages: 1 });
assert.deepStrictEqual(formatPaginationRange(1, 6, 0), { start: 0, end: 0, totalPages: 1 });
assert.strictEqual(
  resolveContractDepositMode({ ...MOCK_CONTRACTS[3], depositSummaryMode: undefined }),
  'CO_RESIDENT_NOTE'
);

// 10b. Contracts review helper, page size & compact pagination
assert.strictEqual(CONTRACTS_PAGE_SIZE, 6);
assert.strictEqual(filterAndPaginateContracts(MOCK_CONTRACTS, {}).limit, CONTRACTS_PAGE_SIZE);
assert.strictEqual(formatPaginationRange(1, Number.NaN, 20).totalPages, Math.ceil(20 / CONTRACTS_PAGE_SIZE));
assert.strictEqual(
  requiresContractTenantReview({ viewerRole: 'PRIMARY_TENANT', status: 'PENDING_TENANT_CONFIRMATION' }),
  true
);
assert.strictEqual(
  requiresContractTenantReview({ viewerRole: 'PRIMARY_TENANT', status: 'ACTIVE', requiresTenantReview: true }),
  true
);
assert.strictEqual(
  requiresContractTenantReview({ viewerRole: 'CO_RESIDENT', status: 'PENDING_TENANT_CONFIRMATION' }),
  false
);
assert.strictEqual(requiresContractTenantReview({ viewerRole: 'PRIMARY_TENANT', status: 'ACTIVE' }), false);

const describePages = (items) =>
  items.map((item) => (item.kind === 'page' ? String(item.page) : '…')).join(' ');
assert.strictEqual(describePages(buildPaginationItems(1, 1)), '1');
assert.strictEqual(describePages(buildPaginationItems(2, 7)), '1 2 3 4 5 6 7');
assert.strictEqual(describePages(buildPaginationItems(1, 20)), '1 2 … 20');
assert.strictEqual(describePages(buildPaginationItems(10, 20)), '1 … 9 10 11 … 20');
assert.strictEqual(describePages(buildPaginationItems(20, 20)), '1 … 19 20');
assert.strictEqual(describePages(buildPaginationItems(99, 20)), '1 … 19 20');
assert(buildPaginationItems(10, 100).length <= 7, 'Compact pagination must stay short for many pages');

// 10c. Invoices validation, BR-10 permission, filtering & pagination tests
assert.strictEqual(INVOICES_PAGE_SIZE, 4);
assert.strictEqual(isValidInvoiceStatusFilter('OVERDUE'), true);
assert.strictEqual(isValidInvoiceStatusFilter('DRAFT'), false);
assert.strictEqual(normalizeInvoiceSearch('  INV   202612  '), 'INV 202612');
assert.strictEqual(isValidBillingMonth('2026-12'), true);
assert.strictEqual(isValidBillingMonth('2026-13'), false);
assert.strictEqual(formatBillingMonthLabel('2026-11'), 'Tháng 11/2026');
assert.strictEqual(calculatePayableTotal(5120000, 200000), 5320000);
assert.strictEqual(calculatePayableTotal(Number.NaN, -50000), 0);
assert.strictEqual(
  canPayInvoice({ viewerRole: 'PRIMARY_TENANT', status: 'OVERDUE', remainingAmount: 5320000 }),
  true
);
assert.strictEqual(
  canPayInvoice({ viewerRole: 'PRIMARY_TENANT', status: 'PARTIALLY_PAID', remainingAmount: 2250000 }),
  true
);
assert.strictEqual(
  canPayInvoice({ viewerRole: 'PRIMARY_TENANT', status: 'PAID', remainingAmount: 0 }),
  false
);
assert.strictEqual(
  canPayInvoice({ viewerRole: 'CO_RESIDENT', status: 'ISSUED', remainingAmount: 6450000 }),
  false,
  'BR-10: Co-resident cannot initiate financial payment on behalf of primary tenant'
);
assert.strictEqual(getInvoicePayActionLabel('PARTIALLY_PAID'), 'Thanh toán số dư');
assert.strictEqual(getInvoicePayActionLabel('OVERDUE'), 'Thanh toán');
assert.match(formatInvoiceTimelineText(MOCK_INVOICES[0]), /Quá hạn 4 ngày/);
assert.match(formatInvoiceTimelineText(MOCK_INVOICES[1]), /Đã xác nhận đợt 1/);
assert.match(formatInvoiceTimelineText(MOCK_INVOICES[3]), /Đã đối soát đủ/);
assert.strictEqual(filterAndPaginateInvoices(MOCK_INVOICES, {}).items.length, 4);
assert.strictEqual(filterAndPaginateInvoices(MOCK_INVOICES, { page: 2, limit: 4 }).items.length, 2);
assert.strictEqual(filterAndPaginateInvoices(MOCK_INVOICES, { billingMonth: '2026-12' }).total, 3);
assert.strictEqual(filterAndPaginateInvoices(MOCK_INVOICES, { search: 'sunrise' }).total, 2);
assert.deepStrictEqual(formatInvoicePaginationRange(1, 4, 6), {
  start: 1,
  end: 4,
  totalPages: 2,
});
assert(buildInvoicePaginationItems(5, 12).length <= 7);

// 10d. Invoice Detail (FE-14-P2, Figma 81:384) validation & cross-feature accounting checks
assert.strictEqual(formatMeterNumber(1550), '1.550');
assert.strictEqual(formatMeterNumber(4.4), '4,4');
assert.strictEqual(clampWaterViolationLevel(-2), 0);
assert.strictEqual(clampWaterViolationLevel(0), 0);
assert.strictEqual(clampWaterViolationLevel(1), 1);
assert.strictEqual(clampWaterViolationLevel(2), 2);
assert.strictEqual(clampWaterViolationLevel(5), 3);

assert.strictEqual(
  hasPendingFullPaymentProof(
    [
      {
        id: 'p1',
        installmentLabel: 'Đợt 1',
        amountReported: 2000000,
        confirmedAmount: null,
        status: 'PENDING',
        submittedAt: '07/12/2026 10:00',
        reviewedAt: null,
        note: null,
        rejectionReason: null,
      },
    ],
    4980000
  ),
  false
);
assert.strictEqual(
  hasPendingFullPaymentProof(
    [
      {
        id: 'p2',
        installmentLabel: 'Đủ số dư',
        amountReported: 4980000,
        confirmedAmount: null,
        status: 'PENDING',
        submittedAt: '07/12/2026 10:00',
        reviewedAt: null,
        note: null,
        rejectionReason: null,
      },
    ],
    4980000
  ),
  true
);

assert.strictEqual(
  getInvoicePaymentActionState(MOCK_INVOICE_DETAILS_BY_ID['inv-202611-001']).canPay,
  true
);
assert.strictEqual(
  getInvoicePaymentActionState(MOCK_INVOICE_DETAILS_BY_ID['inv-202610-001']).canPay,
  false
);
assert.strictEqual(
  getInvoicePaymentActionState({
    viewerRole: 'PRIMARY_TENANT',
    status: 'CANCELLED',
    remainingAmount: 1000000,
    paymentProofs: [],
  }).canPay,
  false
);
assert.strictEqual(
  getInvoicePaymentActionState(MOCK_INVOICE_DETAILS_BY_ID['inv-202612-003']).canPay,
  false,
  'BR-10: Co-resident must have disabled payment CTA on Invoice Detail'
);
assert.strictEqual(
  getInvoicePaymentActionState({
    viewerRole: 'PRIMARY_TENANT',
    status: 'ISSUED',
    remainingAmount: 2000000,
    paymentProofs: [
      {
        id: 'p-full',
        installmentLabel: 'Full pending',
        amountReported: 2000000,
        confirmedAmount: null,
        status: 'PENDING',
        submittedAt: '07/12/2026 11:00',
        reviewedAt: null,
        note: null,
        rejectionReason: null,
      },
    ],
  }).canPay,
  false
);
assert.strictEqual(
  formatPaymentStatusBoxSummary(MOCK_INVOICE_DETAILS_BY_ID['inv-202611-001']),
  'Quá hạn (Hạn chót: 03/12/2026)'
);
assert.strictEqual(
  formatPaymentStatusBoxSummary(MOCK_INVOICE_DETAILS_BY_ID['inv-202610-001']),
  'Đã thanh toán đủ (Hoàn tất: 04/11/2026)'
);

for (const summary of MOCK_INVOICES) {
  const detail = MOCK_INVOICE_DETAILS_BY_ID[summary.id];
  assert(detail, `Missing MOCK_INVOICE_DETAILS_BY_ID entry for ${summary.id}`);
  assert.strictEqual(detail.invoiceCode, summary.invoiceCode);
  assert.strictEqual(detail.roomTitle, summary.roomTitle);
  assert.strictEqual(detail.status, summary.status);
  assert.strictEqual(detail.viewerRole, summary.viewerRole);
  assert.strictEqual(detail.totalAmount, summary.totalAmount);
  assert.strictEqual(detail.lateFee, summary.lateFee);
  assert.strictEqual(detail.paidAmount, summary.paidAmount);
  assert.strictEqual(detail.remainingAmount, summary.remainingAmount);
  const payable = calculatePayableTotal(detail.totalAmount, detail.lateFee);
  const lineItemsSum = detail.items.reduce((acc, item) => acc + item.amount, 0);
  assert.strictEqual(lineItemsSum, payable, `Line items sum mismatch on ${detail.invoiceCode}`);
  assert.strictEqual(payable - detail.paidAmount, detail.remainingAmount);
}

// 9c. Invoice Payment (FE-15-P2 / Figma 82:773) validation & cross-mock tests
assert.strictEqual(formatRawTransferAmount(5320000), '5320000');
assert.strictEqual(formatRawTransferAmount(4965000.4), '4965000');
assert.strictEqual(formatRawTransferAmount(0), '0');
assert.strictEqual(formatRawTransferAmount(-250000), '0');
assert.strictEqual(formatRawTransferAmount(Number.NaN), '0');

assert.strictEqual(formatTransferContent('inv-202611-001'), 'RM-INV-202611-001');
assert.strictEqual(formatTransferContent('  RM-INV-2027-03-01 '), 'RM-INV-2027-03-01');
assert.strictEqual(formatTransferContent('   '), 'RM-INVOICE');

assert.strictEqual(buildSafeZaloUrl('0909 123 456'), 'https://zalo.me/0909123456');
assert.strictEqual(buildSafeZaloUrl('+84-918-234-567'), 'https://zalo.me/0918234567');
assert.strictEqual(
  buildSafeZaloUrl(null, 'https://zalo.me/0909123456'),
  'https://zalo.me/0909123456'
);
assert.strictEqual(buildSafeZaloUrl('12345'), null);
assert.strictEqual(buildSafeZaloUrl(null, 'javascript:alert(1)'), null);
assert.strictEqual(buildSafeZaloUrl(null, 'https://evil.example/0909123456'), null);

assert.strictEqual(
  formatRoomContractLabel('AG-302', 'RM-CTR-001'),
  'AG-302 (HĐ: RM-CTR-001)'
);
assert.strictEqual(formatRoomContractLabel('  ', '  '), 'Đang cập nhật');

assert.strictEqual(
  formatDueDateWithOverdue('03/12/2026', 'OVERDUE', 4),
  '03/12/2026 (Quá hạn 4 ngày)'
);
assert.strictEqual(
  formatDueDateWithOverdue('10/12/2026', 'PARTIALLY_PAID', 0),
  '10/12/2026'
);

assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202611-001']),
  'PAYABLE'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202612-001']),
  'PAYABLE'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202612-002']),
  'PAYABLE'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState({
    ...MOCK_INVOICE_PAYMENTS_BY_ID['inv-202612-002'],
    pendingProofAmount: 4980000,
  }),
  'PENDING_FULL_CONFIRMATION'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202610-001']),
  'ALREADY_PAID'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState({
    ...MOCK_INVOICE_PAYMENTS_BY_ID['inv-202611-001'],
    status: 'CANCELLED',
  }),
  'CANCELLED'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202612-003']),
  'CO_RESIDENT_RESTRICTION'
);
assert.strictEqual(
  resolveInvoicePaymentAccessState(MOCK_INVOICE_PAYMENTS_BY_ID['inv-202609-001']),
  'CO_RESIDENT_RESTRICTION'
);

for (const summary of MOCK_INVOICES) {
  const payment = MOCK_INVOICE_PAYMENTS_BY_ID[summary.id];
  assert(payment, `Missing MOCK_INVOICE_PAYMENTS_BY_ID entry for ${summary.id}`);
  assert.strictEqual(payment.invoiceCode, summary.invoiceCode);
  assert.strictEqual(payment.roomTitle, summary.roomTitle);
  assert.strictEqual(payment.status, summary.status);
  assert.strictEqual(payment.viewerRole, summary.viewerRole);
  assert.strictEqual(payment.totalAmount, summary.totalAmount);
  assert.strictEqual(payment.lateFee, summary.lateFee);
  assert.strictEqual(payment.paidAmount, summary.paidAmount);
  assert.strictEqual(payment.remainingAmount, summary.remainingAmount);
  const payable = calculatePayableTotal(payment.totalAmount, payment.lateFee);
  const summaryItemsSum = payment.summaryItems.reduce((acc, item) => acc + item.amount, 0);
  assert.strictEqual(
    summaryItemsSum,
    payable,
    `Payment summary items sum mismatch on ${payment.invoiceCode}`
  );
  assert.strictEqual(payable - payment.paidAmount, payment.remainingAmount);
}

// 9d. Payment History (FE-16-P2 / Figma 83:1140) validation & cross-mock tests
assert.strictEqual(PAYMENT_HISTORY_PAGE_SIZE, 10);
assert.strictEqual(isValidPaymentHistoryStatusFilter('ALL'), true);
assert.strictEqual(isValidPaymentHistoryStatusFilter('PENDING'), true);
assert.strictEqual(isValidPaymentHistoryStatusFilter('CONFIRMED'), true);
assert.strictEqual(isValidPaymentHistoryStatusFilter('REJECTED'), true);
assert.strictEqual(isValidPaymentHistoryStatusFilter('INVALID'), false);

assert.strictEqual(normalizePaymentHistorySearch('  INV-202612   AG-302  '), 'INV-202612 AG-302');
assert.strictEqual(formatPeriodShortLabel('2026-12'), 'Kỳ 12/2026');
assert.strictEqual(formatPeriodShortLabel('invalid-month'), 'invalid-month');
assert.strictEqual(formatPeriodShortLabel('   '), 'Đang cập nhật');

assert.deepStrictEqual(parseSubmittedAtParts('05/12/2026 09:15'), {
  date: '05/12/2026',
  time: '09:15',
  sortKey: '2026-12-05T09:15',
});
assert.deepStrictEqual(parseSubmittedAtParts('2026-12-07T14:20:00Z'), {
  date: '07/12/2026',
  time: '14:20',
  sortKey: '2026-12-07T14:20',
});

assert.strictEqual(
  getEffectiveTransactionAmount({ amountReported: 3000000, confirmedAmount: 2800000 }),
  2800000
);
assert.strictEqual(
  getEffectiveTransactionAmount({ amountReported: 2000000, confirmedAmount: null }),
  2000000
);

const historySummary = calculatePaymentHistorySummary(MOCK_PAYMENT_HISTORY_RECORDS);
assert.deepStrictEqual(historySummary, {
  totalRecords: 5,
  confirmedAmount: 14370000,
  pendingAmount: 2000000,
});

assert.deepStrictEqual(extractAvailablePaymentPeriods(MOCK_PAYMENT_HISTORY_RECORDS), [
  '2026-12',
  '2026-10',
  '2026-09',
]);

const pendingOnlyHistory = filterAndPaginatePaymentHistory(MOCK_PAYMENT_HISTORY_RECORDS, {
  status: 'PENDING',
});
assert.strictEqual(pendingOnlyHistory.totalFiltered, 1);
assert.strictEqual(pendingOnlyHistory.items[0].id, 'proof-adj-01');

const rejectedOnlyHistory = filterAndPaginatePaymentHistory(MOCK_PAYMENT_HISTORY_RECORDS, {
  status: 'REJECTED',
});
assert.strictEqual(rejectedOnlyHistory.totalFiltered, 1);
assert.strictEqual(rejectedOnlyHistory.items[0].id, 'proof-12-01');

const roomB405History = filterAndPaginatePaymentHistory(MOCK_PAYMENT_HISTORY_RECORDS, {
  search: '  b405 ',
});
assert.strictEqual(roomB405History.totalFiltered, 1);
assert.strictEqual(roomB405History.items[0].invoiceCode, 'INV-202609-001');

const paginatedHistory = filterAndPaginatePaymentHistory(MOCK_PAYMENT_HISTORY_RECORDS, {
  page: 2,
  limit: 2,
});
assert.strictEqual(paginatedHistory.totalFiltered, 5);
assert.strictEqual(paginatedHistory.page, 2);
assert.strictEqual(paginatedHistory.items.length, 2);

const flattenedDetailProofs = Object.values(MOCK_INVOICE_DETAILS_BY_ID).flatMap((inv) =>
  inv.paymentProofs.map((proof) => ({
    id: proof.id,
    invoiceId: inv.id,
    invoiceCode: inv.invoiceCode,
    status: proof.status,
    amountReported: proof.amountReported,
    confirmedAmount: proof.confirmedAmount,
    reviewedAt: proof.reviewedAt,
    rejectionReason: proof.rejectionReason,
  }))
);
assert.strictEqual(flattenedDetailProofs.length, MOCK_PAYMENT_HISTORY_RECORDS.length);
for (const expectedProof of flattenedDetailProofs) {
  const matchedRecord = MOCK_PAYMENT_HISTORY_RECORDS.find((r) => r.id === expectedProof.id);
  assert(matchedRecord, `Missing MOCK_PAYMENT_HISTORY_RECORDS entry for proof ${expectedProof.id}`);
  assert.strictEqual(matchedRecord.invoiceId, expectedProof.invoiceId);
  assert.strictEqual(matchedRecord.invoiceCode, expectedProof.invoiceCode);
  assert.strictEqual(matchedRecord.status, expectedProof.status);
  assert.strictEqual(matchedRecord.amountReported, expectedProof.amountReported);
  assert.strictEqual(matchedRecord.confirmedAmount, expectedProof.confirmedAmount);
  assert.strictEqual(matchedRecord.reviewedAt, expectedProof.reviewedAt);
  assert.strictEqual(matchedRecord.rejectionReason, expectedProof.rejectionReason);
}

// 10. Contract Confirmation validation tests
assert.strictEqual(canActOnContractConfirmation('PRIMARY_TENANT', 'PENDING_TENANT_CONFIRMATION'), true);
assert.strictEqual(canActOnContractConfirmation('CO_RESIDENT', 'PENDING_TENANT_CONFIRMATION'), false);
assert.strictEqual(canActOnContractConfirmation('PRIMARY_TENANT', 'ACTIVE'), false);
assert.strictEqual(
  validateContractConfirmationCheck(false),
  'Vui lòng tích xác nhận bạn đã kiểm tra thông tin hợp đồng và chỉ số ban đầu.'
);
assert.strictEqual(validateContractConfirmationCheck(true), null);
assert.strictEqual(
  validateContractRevisionNote('   '),
  'Vui lòng nhập nội dung thông tin chưa chính xác cần chủ trọ chỉnh sửa.'
);
assert.strictEqual(
  validateContractRevisionNote('Ngắn quá'),
  'Nội dung phản hồi cần tối thiểu 10 ký tự để chủ trọ dễ dàng đối chiếu.'
);
assert.strictEqual(
  validateContractRevisionNote('a'.repeat(501)),
  'Nội dung phản hồi không được vượt quá 500 ký tự.'
);
assert.strictEqual(
  validateContractRevisionNote('Chỉ số điện đầu kỳ thực tế trên công tơ là 1.415 kWh.'),
  null
);
assert.strictEqual(formatOccupantCountLabel(2), '02 người');
assert.strictEqual(formatOccupantCountLabel(12), '12 người');
assert.strictEqual(formatOccupantCountLabel(0), '01 người');
assert.strictEqual(formatConfirmationMeterReading(1420), '1.420');
assert.strictEqual(formatConfirmationMeterReading(-5), '0');

// 10. Contract Renewal validation & duration tests
assert.strictEqual(parseRenewalDMYDate('31/02/2028'), null);
assert.strictEqual(parseRenewalDMYDate('31abc/10/2028'), null);
assert(parseRenewalDMYDate('29/02/2028') !== null, 'Should accept leap day in 2028');
assert.strictEqual(addMonthsToDMYDate('31/10/2027', 6), '30/04/2028');
assert.strictEqual(addMonthsToDMYDate('31/10/2027', 12), '31/10/2028');
assert.strictEqual(addMonthsToDMYDate('31/08/2027', 6), '29/02/2028');
assert.strictEqual(
  validateProposedRenewalEndDate('', '31/10/2027'),
  'Vui lòng chọn hoặc nhập ngày kết thúc mong muốn.'
);
assert.strictEqual(
  validateProposedRenewalEndDate('31/02/2028', '31/10/2027'),
  'Ngày kết thúc không hợp lệ (định dạng chuẩn: DD/MM/YYYY).'
);
assert.strictEqual(
  validateProposedRenewalEndDate('31/10/2027', '31/10/2027'),
  'Ngày kết thúc mới phải sau ngày kết thúc hiện tại (31/10/2027).'
);
assert.strictEqual(
  validateProposedRenewalEndDate('01/11/2031', '31/10/2027'),
  'Thời gian gia hạn tối đa cho mỗi lần đề nghị là 36 tháng.'
);
assert.strictEqual(validateProposedRenewalEndDate('31/10/2028', '31/10/2027'), null);
assert.strictEqual(
  calculateEstimatedRenewalDuration('31/10/2027', '31/10/2028'),
  '12 tháng (đến 31/10/2028)'
);
assert.strictEqual(
  calculateEstimatedRenewalDuration('31/10/2027', '30/04/2028'),
  '6 tháng (đến 30/04/2028)'
);
assert.strictEqual(
  calculateEstimatedRenewalDuration('31/10/2027', '15/05/2028'),
  '6 tháng 15 ngày (đến 15/05/2028)'
);
assert.strictEqual(validateRenewalNote(''), null);
assert.strictEqual(
  validateRenewalNote('x'.repeat(501)),
  'Lời nhắn gửi chủ trọ không được vượt quá 500 ký tự.'
);

const baseRenewalContract = {
  id: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  status: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  daysRemaining: 24,
  renewalWindowDays: 30,
  pendingMoveout: false,
  hasOverdueInvoices: false,
  room: { id: 'r1', roomCode: 'AG-302', title: 'Phòng', address: 'Q10' },
  primaryTenant: { id: 't1', name: 'Tenant' },
  landlord: { id: 'l1', name: 'Landlord' },
  startDate: '01/11/2026',
  endDate: '31/10/2027',
  durationMonths: 12,
  paperSignedDate: '28/10/2026',
  monthlyRent: 4500000,
  depositAmount: 4500000,
  activeRenewal: null,
};
assert.strictEqual(getRenewalIneligibleReason(baseRenewalContract), null);
assert(
  getRenewalIneligibleReason({ ...baseRenewalContract, viewerRole: 'CO_RESIDENT' }) !== null
);
assert(
  getRenewalIneligibleReason({ ...baseRenewalContract, daysRemaining: 90 }) !== null
);
assert(
  getRenewalIneligibleReason({ ...baseRenewalContract, daysRemaining: -1 }) !== null
);
assert(
  getRenewalIneligibleReason({ ...baseRenewalContract, hasOverdueInvoices: true }) !== null
);

// 10. Contract Termination validation & short-notice tests
assert.strictEqual(parseTerminationDMYDate('31/02/2027'), null);
assert.strictEqual(parseTerminationDMYDate('25abc/10/2027'), null);
const fixedToday = new Date(2027, 9, 1); // 01/10/2027
assert.strictEqual(addDaysToDMY(fixedToday, 30), '31/10/2027');
assert.strictEqual(
  validatePlannedMoveoutDate('', fixedToday),
  'Vui lòng nhập ngày dự kiến trả phòng.'
);
assert.strictEqual(
  validatePlannedMoveoutDate('31/02/2027', fixedToday),
  'Ngày dự kiến trả phòng không hợp lệ (định dạng chuẩn: DD/MM/YYYY).'
);
assert.strictEqual(
  validatePlannedMoveoutDate('30/09/2027', fixedToday),
  'Ngày dự kiến trả phòng không thể là ngày trong quá khứ.'
);
assert.strictEqual(
  validatePlannedMoveoutDate('31/12/9999', fixedToday),
  'Ngày dự kiến trả phòng không được vượt quá 24 tháng tính từ hiện tại.'
);
assert.strictEqual(validatePlannedMoveoutDate('15/10/2027', fixedToday), null);
assert.strictEqual(isShortNoticeMoveout('15/10/2027', 30, fixedToday), true);
assert.strictEqual(isShortNoticeMoveout('31/10/2027', 30, fixedToday), false);
assert.strictEqual(isShortNoticeMoveout('15/11/2027', 30, fixedToday), false);
assert.strictEqual(validateTerminationNote(''), null);
assert.strictEqual(
  validateTerminationNote('z'.repeat(501)),
  'Lời nhắn gửi chủ trọ không được vượt quá 500 ký tự.'
);

const baseTerminationContract = {
  id: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  status: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  minimumNoticeDays: 30,
  room: { id: 'r1', roomCode: 'AG-302', title: 'Phòng', address: 'Q10' },
  primaryTenant: { id: 't1', name: 'Tenant' },
  landlord: { id: 'l1', name: 'Landlord' },
  startDate: '01/11/2026',
  endDate: '31/10/2027',
  durationMonths: 12,
  paperSignedDate: '28/10/2026',
  monthlyRent: 4500000,
  depositAmount: 4500000,
  hasLiquidationStatement: false,
  settlementStatusNote: 'Chưa hoàn tất',
  activeNotice: null,
};
assert.strictEqual(getTerminationIneligibleReason(baseTerminationContract), null);
assert(
  getTerminationIneligibleReason({ ...baseTerminationContract, viewerRole: 'CO_RESIDENT' }) !== null
);
assert(
  getTerminationIneligibleReason({ ...baseTerminationContract, status: 'TERMINATED' }) !== null
);

// 11. Co-Residents formatting & validation tests
assert.strictEqual(padTwoDigits(0), '00');
assert.strictEqual(padTwoDigits(-3), '00');
assert.strictEqual(padTwoDigits(1), '01');
assert.strictEqual(padTwoDigits(12), '12');
assert.strictEqual(resolveTotalOccupants(2, 1), 2);
assert.strictEqual(resolveTotalOccupants(0, 1), 2);
assert.strictEqual(formatOccupancyLimitLabel(2, 2, 1), '02 / 02 người tối đa');
assert.strictEqual(formatOccupancyLimitLabel(1, 2, 0), '01 / 02 người tối đa');
assert.strictEqual(formatOccupancyBreakdownLabel(1), '01 Chủ hợp đồng • 01 Người ở cùng');
assert.strictEqual(formatOccupancyBreakdownLabel(0), '01 Chủ hợp đồng • 00 Người ở cùng');
assert.strictEqual(formatCoResidentCountBadge(1), '01 người ở cùng');
assert.strictEqual(formatCoResidentCountBadge(0), '00 người ở cùng');
assert.strictEqual(formatMemberInitials('Trần Quốc Bảo'), 'TQB');
assert.strictEqual(formatMemberInitials('Nguyễn Thị Minh Thư'), 'NMT');
assert.strictEqual(formatMemberInitials('Bảo'), 'BẢ');
assert.strictEqual(formatMemberInitials('   '), 'TV');
assert.strictEqual(maskContactPhone('091***456'), '091***456');
assert.strictEqual(maskContactPhone('0912345456'), '091***456');
assert.strictEqual(maskContactPhone(''), 'Chưa cập nhật');
assert.strictEqual(parseCoResidentDMYDate('31/02/2026'), null);
assert.strictEqual(parseCoResidentDMYDate('01abc/11/2026'), null);
assert(parseCoResidentDMYDate('01/11/2026') !== null);
assert.strictEqual(formatJoinedDateLabel('1/11/2026'), '01/11/2026');
assert.strictEqual(formatJoinedDateLabel('31/02/2026'), 'Đang cập nhật');
assert.strictEqual(formatJoinedDateLabel(''), 'Đang cập nhật');

// 12. Co-Resident Detail error & authority scope tests
assert.strictEqual(extractCoResidentErrorStatus(null), null);
assert.strictEqual(extractCoResidentErrorStatus('error'), null);
assert.strictEqual(extractCoResidentErrorStatus({ statusCode: 403 }), 403);
assert.strictEqual(isCoResidentAccessDeniedError({ statusCode: 403 }), true);
assert.strictEqual(isCoResidentAccessDeniedError({ statusCode: 404 }), false);
assert.strictEqual(isCoResidentNotFoundError({ statusCode: 404 }), true);
assert.strictEqual(isCoResidentNotFoundError({ statusCode: 500 }), false);
assert.strictEqual(resolveAuthorityScopeLabel(''), FALLBACK_AUTHORITY_SCOPE);
assert.strictEqual(
  resolveAuthorityScopeLabel('Không có quyền thay đổi hợp đồng (BR-10)'),
  'Không có quyền thay đổi hợp đồng'
);

console.log('✅ All validation unit tests passed successfully!');

await import('./test-booking-confirmation-api.js');
await import('./test-booking-detail-api.js');
await import('./test-deposit-payment-api.js');
await import('./test-contract-detail-api.js');

await import('./test-contracts-api.js');
await import('./test-invoices-api.js');
await import('./test-invoice-detail-api.js');
await import('./test-invoice-payment-api.js');
await import('./test-payment-history-api.js');

await import('./test-contract-confirmation-api.js');

await import('./test-contract-renewal-api.js');

assert.match(getRenewalIneligibleReason({ ...baseRenewalContract, viewerRole: 'LANDLORD' }), /Chủ trọ/);
await import('./test-contract-renewal-hooks.js');

await import('./test-contract-termination-api.js');

assert.match(getTerminationIneligibleReason({ ...baseTerminationContract, viewerRole: 'LANDLORD' }), /Chủ trọ/);
await import('./test-contract-termination-hooks.js');

await import('./test-co-residents-api.js');

await import('./test-co-resident-detail-api.js');

await import('./test-incidents-validation.js');

await import('./test-incidents-api.js');

await import('./test-incidents-hooks.js');

await import('./test-complaints-validation.js');

await import('./test-complaints-api.js');

await import('./test-messages-validation.js');

await import('./test-messages-api.js');

await import('./test-messages-hooks.js');

await import('./test-complaint-detail-validation.js');

await import('./test-complaint-detail-api.js');

await import('./test-complaint-detail-hooks.js');

await import('./test-notifications-validation.js');

await import('./test-notifications-api.js');

await import('./test-notifications-hooks.js');

await import('./test-roommates-validation.js');

await import('./test-roommates-api.js');

await import('./test-roommates-hooks.js');
