import type {
  InvoiceDetailStatus,
  InvoiceDetailStatusMeta,
  InvoiceDetailType,
  InvoiceDetailViewerRole,
  PaymentProofStatus,
  PaymentProofStatusMeta,
  WaterViolationLevel,
  WaterViolationLevelMeta,
} from './types';

export const INVOICE_DETAIL_STATUS_META: Record<InvoiceDetailStatus, InvoiceDetailStatusMeta> = {
  OVERDUE: {
    label: 'Quá hạn',
    pillClassName: 'bg-danger-soft border border-danger-border text-danger',
    dotClassName: 'bg-danger',
    remainingTextClass: 'text-danger',
    summaryStatusClass: 'text-danger',
  },
  PARTIALLY_PAID: {
    label: 'Đã thanh toán một phần',
    pillClassName: 'bg-brand-50 border border-brand-200 text-brand-600',
    dotClassName: 'bg-brand-500',
    remainingTextClass: 'text-brand-500',
    summaryStatusClass: 'text-brand-600',
  },
  ISSUED: {
    label: 'Chưa thanh toán',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
    remainingTextClass: 'text-text-primary',
    summaryStatusClass: 'text-warning-text',
  },
  PAID: {
    label: 'Đã thanh toán đủ',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    dotClassName: 'bg-success',
    remainingTextClass: 'text-text-muted',
    summaryStatusClass: 'text-secondary-700',
  },
  CANCELLED: {
    label: 'Đã hủy',
    pillClassName: 'bg-surface-muted/70 border border-border-subtle text-text-secondary',
    dotClassName: 'bg-text-disabled',
    remainingTextClass: 'text-text-muted',
    summaryStatusClass: 'text-text-secondary',
  },
};

export const INVOICE_DETAIL_TYPE_LABELS: Record<InvoiceDetailType, string | null> = {
  MONTHLY: null,
  ADJUSTMENT: 'Hóa đơn điều chỉnh',
  LIQUIDATION: 'Hóa đơn tất toán cọc',
};

export const INVOICE_DETAIL_ROLE_BADGES: Record<
  InvoiceDetailViewerRole,
  { label: string; className: string } | null
> = {
  PRIMARY_TENANT: null,
  CO_RESIDENT: {
    label: 'Người ở cùng • Chỉ xem',
    className: 'bg-surface-muted/70 border border-border-subtle text-text-secondary',
  },
};

export const PAYMENT_PROOF_STATUS_META: Record<PaymentProofStatus, PaymentProofStatusMeta> = {
  PENDING: {
    label: 'Chờ xác nhận',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
    subLabel: 'Chờ chủ trọ đối soát',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    dotClassName: 'bg-success',
    subLabel: 'Chủ trọ đã xác nhận thu tiền',
  },
  REJECTED: {
    label: 'Từ chối',
    pillClassName: 'bg-danger-soft border border-danger-border text-danger',
    dotClassName: 'bg-danger',
    subLabel: 'Chứng từ cần nộp lại',
  },
};

export const WATER_VIOLATION_LEVEL_META: Record<WaterViolationLevel, WaterViolationLevelMeta> = {
  0: {
    badgeLabel: 'Nhập đúng hạn (0 kỳ)',
    badgeClassName: 'bg-success-soft border border-success-border text-secondary-700',
  },
  1: {
    badgeLabel: 'Cấp độ 1: Nhắc nhở (1 kỳ)',
    badgeClassName: 'bg-warning-soft border border-warning-border text-warning-text',
  },
  2: {
    badgeLabel: 'Cấp độ 2: Cảnh báo vi phạm (2 kỳ)',
    badgeClassName: 'bg-warning-soft border border-warning-border text-warning-text',
  },
  3: {
    badgeLabel: 'Cấp độ 3: Chuyển chủ trọ xem xét (3 kỳ)',
    badgeClassName: 'bg-danger-soft border border-danger-border text-danger',
  },
};

export const INVOICE_PAYMENT_WORKFLOW_NOTE =
  'Thanh toán định kỳ được thực hiện chuyển khoản bên ngoài theo thông tin tài khoản chủ trọ tại màn hình Thanh toán, sau đó gửi thông báo qua Zalo để chủ trọ kiểm tra và xác nhận thủ công. Số tiền còn nợ sẽ được cập nhật ngay khi chủ trọ đối soát thành công.';

export const WATER_REGULATION_FOOTER_NOTE =
  '* Lưu ý quy chế RentMate: Quá hạn 3 kỳ liên tiếp không nhập chỉ số sẽ chuyển chủ trọ xem xét xử lý theo điều khoản hợp đồng (không tự động chấm dứt hợp đồng).';
