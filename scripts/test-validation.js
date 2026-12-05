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
  parseRenewalDMYDate,
  addMonthsToDMYDate,
  validateProposedRenewalEndDate,
  calculateEstimatedRenewalDuration,
  validateRenewalNote,
  getRenewalIneligibleReason,
} from '../src/features/contract-renewal/utils/validation.ts';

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
  getRenewalIneligibleReason({ ...baseRenewalContract, hasOverdueInvoices: true }) !== null
);

console.log('✅ All validation unit tests passed successfully!');

await import('./test-booking-confirmation-api.js');
await import('./test-booking-detail-api.js');
await import('./test-deposit-payment-api.js');
await import('./test-contract-renewal-api.js');

assert.match(getRenewalIneligibleReason({ ...baseRenewalContract, viewerRole: 'LANDLORD' }), /Chủ trọ/);
await import('./test-contract-renewal-hooks.js');
