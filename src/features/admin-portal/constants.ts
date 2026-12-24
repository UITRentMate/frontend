import type {
  AdminAuditCategory,
  AdminComplaintSanctionId,
  AdminComplaintStatus,
  AdminComplaintTargetType,
  AdminDateRangeId,
  AdminKycDocumentTab,
  AdminKycFilterTab,
  AdminKycStatus,
  AdminListingReportFilter,
  AdminListingStatus,
  AdminListingStatusFilter,
  AdminRegionId,
  AdminUserAccountStatus,
  AdminUserLockType,
  AdminUserRoleFilter,
  AdminUserStatusFilter,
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

export const ADMIN_USERS_PAGE_SIZE = 6;
export const MIN_USER_ACTION_REASON_LENGTH = 10;

export const ADMIN_USER_ROLE_TABS: Array<{
  id: AdminUserRoleFilter;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả vai trò' },
  { id: 'tenant', label: 'Người thuê' },
  { id: 'landlord', label: 'Chủ trọ' },
];

export const ADMIN_USER_STATUS_OPTIONS: Array<{
  id: AdminUserStatusFilter;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả trạng thái' },
  { id: 'active', label: 'Đang hoạt động' },
  { id: 'temp_locked', label: 'Tạm khóa' },
  { id: 'permanently_locked', label: 'Khóa vĩnh viễn' },
  { id: 'reported', label: 'Đang bị báo cáo' },
];

export const ADMIN_USER_LOCK_OPTIONS: Array<{
  id: AdminUserLockType;
  label: string;
  description: string;
}> = [
  {
    id: 'temp_locked_7d',
    label: 'Tạm khóa 7 ngày',
    description: 'Tự động ẩn phòng trống và hạn chế gửi tin mới trong 7 ngày.',
  },
  {
    id: 'temp_locked_review',
    label: 'Tạm khóa chờ duyệt',
    description: 'Đóng băng thao tác giao dịch cho đến khi hoàn tất rà soát khiếu nại.',
  },
  {
    id: 'permanently_locked',
    label: 'Khóa vĩnh viễn',
    description: 'Thu hồi quyền truy cập dài hạn đối với tài khoản vi phạm nghiêm trọng.',
  },
];

export const ADMIN_USER_STATUS_META: Record<
  AdminUserAccountStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  active: {
    label: 'Đang hoạt động',
    badgeClass: 'border-success-border bg-success-soft text-secondary-700',
    dotClass: 'bg-secondary-500',
  },
  temp_locked_review: {
    label: 'Tạm khóa (Chờ duyệt)',
    badgeClass: 'border-warning-border bg-warning-soft text-warning-text',
    dotClass: 'bg-warning',
  },
  temp_locked_7d: {
    label: 'Tạm khóa (7 ngày)',
    badgeClass: 'border-warning-border bg-warning-soft text-warning-text',
    dotClass: 'bg-warning',
  },
  permanently_locked: {
    label: 'Khóa vĩnh viễn',
    badgeClass: 'border-danger-border bg-danger-soft text-danger',
    dotClass: 'bg-danger',
  },
};

export const ADMIN_LISTING_DEFAULT_PAGE_SIZE = 5;
export const ADMIN_LISTING_PAGE_SIZE_OPTIONS = [5, 10, 20] as const;
export const MIN_LISTING_MODERATION_REASON_LENGTH = 10;

export const ADMIN_LISTING_STATUS_TABS: Array<{
  id: AdminListingStatusFilter;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả tin đăng' },
  { id: 'active', label: 'Đang hiển thị' },
  { id: 'hidden_by_landlord', label: 'Đã ẩn bởi chủ trọ' },
  { id: 'hidden_by_admin', label: 'Đã ẩn bởi Admin' },
  { id: 'reported', label: 'Tin bị báo cáo' },
];

export const ADMIN_LISTING_REPORT_FILTER_OPTIONS: Array<{
  id: AdminListingReportFilter;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả báo cáo' },
  { id: 'has_reports', label: 'Có báo cáo vi phạm' },
  { id: 'no_reports', label: 'Chưa có báo cáo' },
];

export const ADMIN_LISTING_STATUS_META: Record<
  AdminListingStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  active: {
    label: 'Đang hiển thị',
    badgeClass: 'border-success-border bg-success-soft text-secondary-700',
    dotClass: 'bg-secondary-500',
  },
  hidden_by_landlord: {
    label: 'Đã ẩn bởi chủ trọ',
    badgeClass: 'border-border-subtle bg-slate-100 text-text-secondary',
    dotClass: 'bg-slate-400',
  },
  hidden_by_admin: {
    label: 'Đã ẩn bởi Admin',
    badgeClass: 'border-danger-border bg-danger-soft text-danger',
    dotClass: 'bg-danger',
  },
};

export const ADMIN_COMPLAINT_DEFAULT_PAGE_SIZE = 5;
export const ADMIN_AUDIT_DEFAULT_PAGE_SIZE = 6;
export const ADMIN_TABLE_PAGE_SIZE_OPTIONS = [5, 6, 10, 20] as const;
export const MIN_COMPLAINT_CONCLUSION_LENGTH = 10;

export const ADMIN_COMPLAINT_STATUS_META: Record<
  AdminComplaintStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  pending: {
    label: 'Chờ xử lý',
    badgeClass: 'border-warning-border bg-warning-soft text-warning-text',
    dotClass: 'bg-warning',
  },
  in_review: {
    label: 'Đang xử lý',
    badgeClass: 'border-info-border bg-info-soft text-sky-700',
    dotClass: 'bg-info',
  },
  resolved: {
    label: 'Đã giải quyết',
    badgeClass: 'border-success-border bg-success-soft text-secondary-700',
    dotClass: 'bg-secondary-500',
  },
  rejected: {
    label: 'Bị từ chối',
    badgeClass: 'border-border-subtle bg-slate-100 text-text-secondary',
    dotClass: 'bg-slate-400',
  },
};

export const ADMIN_COMPLAINT_TARGET_META: Record<
  AdminComplaintTargetType,
  {
    label: string;
    badgeClass: string;
  }
> = {
  landlord: {
    label: 'Chủ trọ',
    badgeClass: 'border-brand-200 bg-brand-50 text-brand-700',
  },
  listing: {
    label: 'Tin đăng',
    badgeClass: 'border-expired-border bg-expired-soft text-expired-text',
  },
  tenant: {
    label: 'Người thuê',
    badgeClass: 'border-info-border bg-info-soft text-sky-700',
  },
};

export const ADMIN_COMPLAINT_SANCTION_OPTIONS: Array<{
  id: AdminComplaintSanctionId;
  label: string;
}> = [
  { id: 'temp_lock_account', label: 'Khóa tài khoản tạm thời' },
  { id: 'perm_lock_account', label: 'Khóa tài khoản vĩnh viễn' },
  { id: 'hide_listing', label: 'Ẩn tin đăng phòng liên quan' },
  { id: 'revoke_landlord', label: 'Tước quyền Chủ trọ' },
];

export const ADMIN_AUDIT_CATEGORY_OPTIONS: Array<{
  id: 'all' | AdminAuditCategory;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả thao tác' },
  { id: 'complaint', label: 'Khiếu nại & Tranh chấp' },
  { id: 'listing', label: 'Kiểm duyệt tin đăng' },
  { id: 'contract', label: 'Hợp đồng & Cọc' },
  { id: 'account', label: 'Tài khoản & KYC' },
  { id: 'auth', label: 'Đăng nhập & Hồ sơ' },
];

export const ADMIN_AUDIT_CATEGORY_LABELS: Record<AdminAuditCategory, string> = {
  complaint: 'Khiếu nại',
  listing: 'Tin đăng',
  contract: 'Hợp đồng & Cọc',
  account: 'Tài khoản & KYC',
  auth: 'Đăng nhập & Hồ sơ',
};
