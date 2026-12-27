const MAX_METER_INTEGER_DIGITS = 9;
const MAX_METER_DECIMAL_DIGITS = 3;

/**
 * Chuẩn hóa chuỗi chỉ số điện/nước người dùng nhập theo chuẩn vi-VN:
 * - Bỏ dấu chấm phân cách hàng nghìn (`.`) và ký tự không hợp lệ.
 * - Dùng dấu phẩy (`,`) làm dấu thập phân (tối đa 3 chữ số lẻ).
 * - Bỏ số 0 dư ở đầu phần nguyên (ví dụ: "05" -> "5", "00,5" -> "0.5", ",5" -> "0.5").
 * Trả về chuỗi chuẩn ASCII dùng dấu `.` làm dấu thập phân để validate/gửi BE.
 */
export function sanitizeMeterReadingInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9,]/g, '');
  if (!cleaned) return '';

  const commaIndex = cleaned.indexOf(',');
  const hasDecimal = commaIndex !== -1;
  const rawInt = hasDecimal ? cleaned.slice(0, commaIndex) : cleaned;
  const rawDec = hasDecimal ? cleaned.slice(commaIndex + 1).replace(/,/g, '') : '';

  const strippedInt = rawInt.replace(/^0+(?=\d)/, '');
  const intPart = (strippedInt || (hasDecimal ? '0' : '')).slice(0, MAX_METER_INTEGER_DIGITS);

  if (!hasDecimal) {
    return intPart;
  }

  const decPart = rawDec.slice(0, MAX_METER_DECIMAL_DIGITS);
  return `${intPart}.${decPart}`;
}

/**
 * Định dạng chuỗi chỉ số chuẩn ASCII ("12345.6") sang hiển thị vi-VN ("12.345,6").
 */
export function formatMeterReadingInput(canonical: string): string {
  if (!canonical) return '';
  const dotIndex = canonical.indexOf('.');
  const hasDecimal = dotIndex !== -1;
  const intPart = hasDecimal ? canonical.slice(0, dotIndex) : canonical;
  const decPart = hasDecimal ? canonical.slice(dotIndex + 1) : '';
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return hasDecimal ? `${formattedInt},${decPart}` : formattedInt;
}

/**
 * Chuẩn hóa lần cuối trước khi kiểm tra/gửi BE (bỏ dấu chấm lẻ cuối như "1234." -> "1234").
 */
export function normalizeMeterReadingForSubmit(canonical: string): string {
  return canonical.trim().replace(/\.$/, '');
}
