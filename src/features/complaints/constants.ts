import { COMPLAINTS_PAGE_SIZE } from './utils/validation';
import type {
  ComplaintStatus,
  ComplaintStatusFilterOption,
  ComplaintStatusVisualMeta,
  ComplaintViewerRole,
} from './types';

export { COMPLAINTS_PAGE_SIZE };

export const COMPLAINT_STATUS_FILTER_OPTIONS: readonly ComplaintStatusFilterOption[] = [
  { value: 'ALL', label: 'Tất cả trạng thái khiếu nại' },
  { value: 'PENDING_RECEPTION', label: 'Đang chờ tiếp nhận' },
  { value: 'VERIFYING', label: 'Đang xác minh' },
  { value: 'RESOLVED', label: 'Đã giải quyết' },
];

export const COMPLAINT_STATUS_VISUAL_META: Record<ComplaintStatus, ComplaintStatusVisualMeta> = {
  PENDING_RECEPTION: {
    label: 'Đang chờ tiếp nhận',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
    iconBoxClassName: 'bg-warning-soft border border-warning-border text-warning-text',
  },
  VERIFYING: {
    label: 'Đang xác minh',
    pillClassName: 'bg-info-soft border border-info-border text-settled-text',
    dotClassName: 'bg-info',
    iconBoxClassName: 'bg-info-soft border border-info-border text-info',
  },
  RESOLVED: {
    label: 'Đã giải quyết',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    dotClassName: 'bg-success',
    iconBoxClassName: 'bg-success-soft border border-success-border text-secondary-600',
  },
};

export const COMPLAINT_VIEWER_ROLE_META: Record<
  ComplaintViewerRole,
  { label: string; badgeClassName: string }
> = {
  PRIMARY_TENANT: {
    label: 'Chủ hợp đồng',
    badgeClassName: 'bg-brand-50 border border-brand-100 text-brand-500',
  },
  CO_RESIDENT: {
    label: 'Người ở cùng • Chỉ xem',
    badgeClassName: 'bg-surface-muted/70 border border-border-subtle text-text-secondary',
  },
};

export const COMPLAINT_INFO_NOTICE = {
  slaRuleText: 'Có thể gửi khiếu nại khi sự cố ở trạng thái "Mới" quá 72 giờ.',
  receiverLabel: 'Người tiếp nhận: Quản trị viên hệ thống RentMate',
  authorityPrefix: 'Mọi khiếu nại được tiếp nhận trực tiếp bởi ',
  authorityHighlight: 'Quản trị viên hệ thống RentMate',
  authoritySuffix: ' nhằm bảo vệ quyền lợi hợp đồng và tính minh bạch giữa các bên.',
} as const;
