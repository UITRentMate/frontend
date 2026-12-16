export function isValidBillingMonth(month: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month.trim());
}

export function formatBillingMonthLabel(billingMonth: string): string {
  const trimmed = billingMonth.trim();
  if (!isValidBillingMonth(trimmed)) {
    return trimmed || 'Đang cập nhật';
  }
  const [year, month] = trimmed.split('-');
  return `Tháng ${month}/${year}`;
}

export function calculatePayableTotal(totalAmount: number, lateFee: number): number {
  const safeBase = Number.isFinite(totalAmount) && totalAmount > 0 ? totalAmount : 0;
  const safePenalty = Number.isFinite(lateFee) && lateFee > 0 ? lateFee : 0;
  return safeBase + safePenalty;
}

export function formatMeterNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 3,
  }).format(value);
}
