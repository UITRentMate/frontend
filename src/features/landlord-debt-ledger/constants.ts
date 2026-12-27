import type { DebtRiskStatus, DebtSortOption, DebtTabFilter } from './types';

export const DEBT_FILTER_TABS: Array<{ id: DebtTabFilter; label: string; dotClass: string }> = [
  { id: 'all', label: 'Tất cả nợ', dotClass: 'bg-brand-500' },
  { id: 'overdue_light', label: 'Quá hạn 1 - 5 ngày', dotClass: 'bg-amber-500' },
  { id: 'bad_debt', label: 'Nợ xấu', dotClass: 'bg-rose-500' },
  { id: 'partial', label: 'Đã trả 1 phần', dotClass: 'bg-sky-500' },
];

export const DEBT_SORT_OPTIONS: Array<{ id: DebtSortOption; label: string }> = [
  { id: 'debt_desc', label: 'Dư nợ: Cao nhất' },
  { id: 'overdue_desc', label: 'Trễ hạn: Lâu nhất' },
  { id: 'room_asc', label: 'Phòng: A - Z' },
];

export const QUICK_PAYMENT_PRESETS_VND = [500_000, 1_000_000] as const;

export const MAX_EVIDENCE_PHOTOS_REQUIRED = 2;

export const DEBT_STATUS_META: Record<
  DebtRiskStatus,
  {
    label: string;
    badgeClass: string;
    daysBadgeClass: string;
  }
> = {
  bad_debt: {
    label: 'NỢ XẤU CẤP 3',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    daysBadgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  overdue: {
    label: 'Quá hạn',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    daysBadgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  partial: {
    label: 'Trả góp',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
    daysBadgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  settled: {
    label: 'Đã tất toán',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    daysBadgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  liquidated: {
    label: 'Đã thanh lý & mở trống',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    daysBadgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};
