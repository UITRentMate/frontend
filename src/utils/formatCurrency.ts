export const rentFormatter = new Intl.NumberFormat('vi-VN');

/**
 * Định dạng số tiền sang chuẩn Việt Nam Đồng (VND)
 * Ví dụ: 4500000 -> "4.500.000 đ"
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount)) return '0 đ';
  return `${rentFormatter.format(amount)} đ`;
}

/**
 * Giữ lại chữ số ASCII và bỏ số 0 dư ở đầu (ví dụ: "0035000" -> "35000", "0" -> "0", "" -> "").
 */
export function sanitizeVndDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/^0+(?=\d)/, '');
}

/**
 * Định dạng chuỗi/số tiền khi nhập với dấu chấm phân cách hàng nghìn.
 * Ví dụ: "35000" -> "35.000", "3500000" -> "3.500.000", "" -> ""
 */
export function formatVndInput(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const raw = typeof value === 'number' ? (Number.isFinite(value) ? String(Math.round(value)) : '') : value;
  const digits = sanitizeVndDigits(raw);
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Chuyển chuỗi tiền đã định dạng ("3.500.000") hoặc chuỗi số thô ("3500000") về number.
 * Trả về NaN nếu chuỗi rỗng.
 */
export function parseVndInput(raw: string): number {
  const digits = sanitizeVndDigits(raw);
  if (!digits) return Number.NaN;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default formatCurrency;
