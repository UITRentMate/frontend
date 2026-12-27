import type { InvoicePaymentStatus, InvoiceTabFilter, MeterFloorTab } from './types';

export const INVOICE_PAGE_SIZE = 5;

export const INVOICE_TAB_OPTIONS: Array<{
  key: InvoiceTabFilter;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending_approval', label: 'Chờ đối soát nộp tiền', dotColor: 'bg-amber-500' },
  { key: 'unpaid', label: 'Chưa thanh toán' },
  { key: 'paid', label: 'Đã thanh toán đủ', dotColor: 'bg-emerald-500' },
  { key: 'overdue', label: 'Quá hạn', dotColor: 'bg-rose-500' },
];

export const BILLING_PERIOD_OPTIONS = [
  { value: '10/2026', label: 'Kỳ: Tháng 10/2026' },
  { value: 'all', label: 'Tất cả các kỳ' },
];

export const FLOOR_FILTER_OPTIONS = [
  { value: 'all', label: 'Tất cả tầng (Tầng 1, 2, 3)' },
  { value: '1', label: 'Tầng 1' },
  { value: '2', label: 'Tầng 2' },
  { value: '3', label: 'Tầng 3' },
];

export const METER_FLOOR_TABS: Array<{ key: MeterFloorTab; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: '1', label: 'Tầng 1' },
  { key: '2', label: 'Tầng 2' },
  { key: '3', label: 'Tầng 3' },
];

export const INVOICE_STATUS_META: Record<
  InvoicePaymentStatus,
  {
    label: string;
    badgeClass: string;
    dotClass?: string;
  }
> = {
  pending_approval: {
    label: 'Chờ duyệt',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    dotClass: 'bg-amber-500',
  },
  unpaid: {
    label: 'Chưa thanh toán',
    badgeClass: 'border-slate-200 bg-slate-50 text-text-secondary',
  },
  partial: {
    label: 'Thanh toán một phần',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  paid: {
    label: 'Đã thanh toán đủ',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  overdue: {
    label: 'Quá hạn',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-600',
  },
};
