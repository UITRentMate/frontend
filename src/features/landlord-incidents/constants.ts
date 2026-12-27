import type { LandlordIncidentFilterTab, LandlordIncidentStatus } from './types';

export const INCIDENT_FILTER_TABS: Array<{
  id: LandlordIncidentFilterTab;
  label: string;
  activeClass: string;
  idleClass: string;
}> = [
  {
    id: 'all',
    label: 'Tất cả',
    activeClass: 'border-brand-500 bg-brand-500 text-white shadow-soft-xs',
    idleClass: 'border-slate-200 bg-white text-text-secondary hover:border-brand-300 hover:text-brand-600',
  },
  {
    id: 'new',
    label: 'Mới tiếp nhận',
    activeClass: 'border-rose-500 bg-rose-500 text-white shadow-soft-xs',
    idleClass: 'border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100/70',
  },
  {
    id: 'in_progress',
    label: 'Đang xử lý',
    activeClass: 'border-amber-500 bg-amber-500 text-white shadow-soft-xs',
    idleClass: 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100/70',
  },
  {
    id: 'awaiting_acceptance',
    label: 'Chờ nghiệm thu',
    activeClass: 'border-sky-500 bg-sky-500 text-white shadow-soft-xs',
    idleClass: 'border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100/70',
  },
  {
    id: 'closed',
    label: 'Đã đóng',
    activeClass: 'border-emerald-600 bg-emerald-600 text-white shadow-soft-xs',
    idleClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100/70',
  },
];

export const INCIDENT_STATUS_META: Record<
  LandlordIncidentStatus,
  {
    label: string;
    badgeClass: string;
  }
> = {
  new: {
    label: 'Mới tiếp nhận',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  in_progress: {
    label: 'Đang xử lý',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  awaiting_acceptance: {
    label: 'Chờ nghiệm thu',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  closed: {
    label: 'Đã đóng',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

export const QUICK_TECHNICIAN_SLOTS: Array<{
  label: string;
  hint: string;
  isOptimal?: boolean;
}> = [
  { label: 'Hôm nay, 16:30', hint: 'Tối ưu', isOptimal: true },
  { label: 'Hôm nay, 18:00', hint: 'Sau giờ làm' },
  { label: 'Sáng mai, 09:00', hint: 'Ca sớm' },
];

export const MAX_CREATE_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_SIZE_BYTES = 25 * 1024 * 1024;
export const MAX_DESCRIPTION_LENGTH = 500;
export const SLA_AUTO_CLOSE_DAYS = 5;
