import type {
  AdminDateRangeId,
  AdminKycDocumentTab,
  AdminKycFilterTab,
  AdminKycStatus,
  AdminRegionId,
} from './types';

export const ADMIN_REGION_OPTIONS: Array<{
  id: AdminRegionId;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả khu vực' },
  { id: 'q10', label: 'Quận 10 (ĐH Bách Khoa)' },
  { id: 'thu-duc', label: 'TP. Thủ Đức (Khu ĐHQG)' },
  { id: 'q7', label: 'Quận 7 (RMIT – TĐT)' },
  { id: 'cau-giay', label: 'Cầu Giấy (ĐHQGHN)' },
];

export const ADMIN_DATE_RANGE_OPTIONS: Array<{
  id: AdminDateRangeId;
  label: string;
}> = [
  { id: '7d', label: '7 ngày qua' },
  { id: '30d', label: '30 ngày qua' },
  { id: 'month', label: 'Tháng 10/2026' },
];

export const ADMIN_KYC_FILTER_TABS: Array<{
  id: AdminKycFilterTab;
  label: string;
  activeClass: string;
  idleClass: string;
}> = [
  {
    id: 'pending',
    label: 'Chờ duyệt',
    activeClass: 'border-brand-500 bg-brand-500 text-white shadow-soft-xs',
    idleClass: 'border-border-subtle bg-white text-text-secondary hover:border-brand-300 hover:text-brand-600',
  },
  {
    id: 'approved',
    label: 'Đã duyệt',
    activeClass: 'border-secondary-600 bg-secondary-600 text-white shadow-soft-xs',
    idleClass: 'border-secondary-200 bg-secondary-50/70 text-secondary-700 hover:bg-secondary-100/70',
  },
  {
    id: 'rejected',
    label: 'Đã từ chối',
    activeClass: 'border-danger bg-danger text-white shadow-soft-xs',
    idleClass: 'border-danger-border bg-danger-soft text-danger hover:bg-red-100/70',
  },
  {
    id: 'all',
    label: 'Tất cả',
    activeClass: 'border-brand-800 bg-brand-800 text-white shadow-soft-xs',
    idleClass: 'border-border-subtle bg-white text-text-secondary hover:border-brand-300',
  },
];

export const ADMIN_KYC_STATUS_META: Record<
  AdminKycStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  pending: {
    label: 'Chờ thẩm định',
    badgeClass: 'border-warning-border bg-warning-soft text-warning-text',
    dotClass: 'bg-warning',
  },
  needs_supplement: {
    label: 'Cần bổ sung',
    badgeClass: 'border-danger-border bg-danger-soft text-danger',
    dotClass: 'bg-danger',
  },
  approved: {
    label: 'Đã duyệt',
    badgeClass: 'border-success-border bg-success-soft text-secondary-700',
    dotClass: 'bg-secondary-500',
  },
  rejected: {
    label: 'Đã từ chối',
    badgeClass: 'border-danger-border bg-danger-soft text-danger',
    dotClass: 'bg-danger',
  },
};

export const ADMIN_KYC_DOCUMENT_TABS: Array<{
  id: AdminKycDocumentTab;
  label: string;
  subLabel?: string;
}> = [
  { id: 'id-card', label: 'CCCD gắn chip', subLabel: '2 mặt' },
  { id: 'ownership', label: 'Sổ hồng & Quyền sở hữu', subLabel: '2 trang' },
  { id: 'business-license', label: 'Giấy phép KD / Ủy quyền', subLabel: '1 tệp' },
];

export const MIN_REJECTION_REASON_LENGTH = 10;
export const MAX_INTERNAL_NOTE_LENGTH = 500;
