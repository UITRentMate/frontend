import type {
  ContractDurationFilter,
  EquipmentConditionStatus,
  LandlordContractStatus,
  LandlordContractTab,
} from './types';

export const CONTRACT_PAGE_SIZE = 5;

export const MAX_RENEWAL_AGREEMENT_CHARS = 500;

export const CONTRACT_TAB_OPTIONS: Array<{
  key: LandlordContractTab;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Đang hiệu lực', dotColor: 'bg-sky-500' },
  { key: 'expiring_soon', label: 'Sắp hết hạn', dotColor: 'bg-amber-500' },
  { key: 'handover_settling', label: 'Đang thanh lý / Bàn giao', dotColor: 'bg-brand-500' },
  { key: 'ended', label: 'Đã kết thúc / Lưu trữ', dotColor: 'bg-slate-400' },
];

export const CONTRACT_DURATION_OPTIONS: Array<{
  value: ContractDurationFilter;
  label: string;
}> = [
  { value: 'all', label: 'Tất cả kỳ hạn' },
  { value: '12', label: 'Kỳ hạn 12 tháng' },
  { value: '6', label: 'Kỳ hạn 6 tháng' },
  { value: 'other', label: 'Kỳ hạn khác' },
];

export const CONTRACT_STATUS_META: Record<
  LandlordContractStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
    roomPillClass: string;
  }
> = {
  active: {
    label: 'Đang hiệu lực',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
    roomPillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  expiring_soon: {
    label: 'Sắp hết hạn',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    roomPillClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  pending_handover: {
    label: 'Chờ bàn giao',
    badgeClass: 'bg-indigo-50 text-brand-500 border-indigo-200',
    dotClass: 'bg-brand-500',
    roomPillClass: 'bg-indigo-50 text-brand-500 border-indigo-200',
  },
  settling_deposit: {
    label: 'Đang thanh lý cọc',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    roomPillClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  overdue_violation: {
    label: 'Vi phạm nợ xấu',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    roomPillClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  ended: {
    label: 'Đã kết thúc',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400',
    roomPillClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const EQUIPMENT_STATUS_META: Record<
  EquipmentConditionStatus,
  {
    label: string;
    badgeLabel: string;
    rowClass: string;
    badgeClass: string;
  }
> = {
  normal: {
    label: 'Bình thường',
    badgeLabel: 'Đạt chuẩn',
    rowClass: 'border-slate-200 bg-white',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  damaged: {
    label: 'Hỏng hóc',
    badgeLabel: 'Có hư hao',
    rowClass: 'border-amber-300 bg-amber-50/40',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  lost: {
    label: 'Mất mát',
    badgeLabel: 'Thất lạc thiết bị',
    rowClass: 'border-rose-300 bg-rose-50/40',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
  },
};

export const SAMPLE_EVIDENCE_GALLERY = [
  '/assets/5d031.png',
  '/assets/955a8.png',
  '/assets/56e1d.png',
  '/assets/a9e42.png',
  '/assets/25cb2.png',
  '/assets/0ad3e.png',
];
