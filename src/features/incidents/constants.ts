import { INCIDENTS_PAGE_SIZE } from './utils/validation';
import type {
  IncidentStatus,
  IncidentStatusTabOption,
  IncidentStatusVisualMeta,
  IncidentViewerRole,
} from './types';

export { INCIDENTS_PAGE_SIZE };

export const INCIDENT_STATUS_TABS: readonly IncidentStatusTabOption[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'NEW', label: 'Mới' },
  { value: 'IN_PROGRESS', label: 'Đang xử lý' },
  { value: 'PENDING_INSPECTION', label: 'Chờ nghiệm thu' },
  { value: 'CLOSED', label: 'Đã đóng' },
];

export const INCIDENT_STATUS_VISUAL_META: Record<IncidentStatus, IncidentStatusVisualMeta> = {
  NEW: {
    label: 'Mới',
    pillClassName: 'bg-settled-soft border border-settled-border text-settled-text',
    cardBorderClassName: 'border border-border-subtle',
  },
  IN_PROGRESS: {
    label: 'Đang xử lý',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    cardBorderClassName: 'border border-border-subtle',
  },
  PENDING_INSPECTION: {
    label: 'Chờ nghiệm thu',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    cardBorderClassName: 'border-2 border-brand-500',
  },
  CLOSED: {
    label: 'Đã đóng',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    cardBorderClassName: 'border border-border-subtle',
  },
};

export const INCIDENT_VIEWER_ROLE_META: Record<
  IncidentViewerRole,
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

export const INCIDENT_SLA_NOTICE_TEXT =
  'Bạn có thể gửi khiếu nại nếu sự cố vẫn ở trạng thái Mới quá 72 giờ.';

export * from './incidentReportConstants';
