import type {
  ComplaintDetailStatus,
  ComplaintDetailStatusVisualMeta,
  ComplaintLinkedIncidentStatus,
  LinkedIncidentStatusVisualMeta,
} from './types';

/** Default complaint handler display label when omitted by API payload. */
export const DEFAULT_COMPLAINT_RECEIVER_LABEL =
  'Quản trị viên hệ thống (Admin) RentMate';

/** Visual badge metadata keyed by complaint detail workflow status. */
export const COMPLAINT_DETAIL_STATUS_META: Record<
  ComplaintDetailStatus,
  ComplaintDetailStatusVisualMeta
> = {
  PENDING_RECEPTION: {
    label: 'Đang chờ tiếp nhận',
    pillClassName: 'bg-info-soft border border-info-border text-settled-text',
    dotClassName: 'bg-info',
  },
  VERIFYING: {
    label: 'Đang xác minh',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
  },
  RESOLVED: {
    label: 'Đã giải quyết',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    dotClassName: 'bg-success',
  },
};

/** Default status note copy templates keyed by complaint detail status. */
export const COMPLAINT_STATUS_DEFAULT_NOTES: Record<ComplaintDetailStatus, string> = {
  PENDING_RECEPTION: `Chưa có cập nhật mới từ ${DEFAULT_COMPLAINT_RECEIVER_LABEL}.`,
  VERIFYING: `${DEFAULT_COMPLAINT_RECEIVER_LABEL} đang phối hợp xác minh tiến độ xử lý sự cố với chủ trọ.`,
  RESOLVED: `${DEFAULT_COMPLAINT_RECEIVER_LABEL} đã xác nhận hoàn tất xử lý và đóng hồ sơ khiếu nại.`,
};

/** Visual badge metadata keyed by linked incident status. */
export const LINKED_INCIDENT_STATUS_META: Record<
  ComplaintLinkedIncidentStatus,
  LinkedIncidentStatusVisualMeta
> = {
  NEW: {
    label: 'Mới',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
  },
  IN_PROGRESS: {
    label: 'Đang xử lý',
    pillClassName: 'bg-info-soft border border-info-border text-settled-text',
  },
  PENDING_INSPECTION: {
    label: 'Chờ nghiệm thu',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
  },
  CLOSED: {
    label: 'Đã đóng',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
  },
};

/**
 * Resolves the status note shown on the complaint detail card, falling back to a status-specific default.
 */
export function resolveComplaintStatusNote(
  status: ComplaintDetailStatus,
  customNote: string,
  receiverLabel: string
): string {
  const cleanNote = customNote.trim();
  if (cleanNote) return cleanNote;
  const cleanReceiver = receiverLabel.trim() || DEFAULT_COMPLAINT_RECEIVER_LABEL;
  if (status === 'PENDING_RECEPTION') {
    return `Chưa có cập nhật mới từ ${cleanReceiver}.`;
  }
  if (status === 'VERIFYING') {
    return `${cleanReceiver} đang phối hợp xác minh tiến độ xử lý sự cố với chủ trọ.`;
  }
  return `${cleanReceiver} đã xác nhận hoàn tất xử lý và đóng hồ sơ khiếu nại.`;
}
