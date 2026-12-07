import type {
  InvoiceFilterOption,
  InvoiceFilterStatus,
  InvoiceStatus,
  InvoiceStatusVisualMeta,
  InvoiceType,
  InvoiceViewerRole,
} from './types';
import { INVOICES_PAGE_SIZE } from './utils/validation';

export { INVOICES_PAGE_SIZE };

export const INVOICE_STATUS_FILTER_OPTIONS: readonly InvoiceFilterOption<InvoiceFilterStatus>[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'OVERDUE', label: 'Quá hạn' },
  { value: 'PARTIALLY_PAID', label: 'Đã thanh toán một phần' },
  { value: 'ISSUED', label: 'Chưa thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán đủ' },
];

export const INVOICE_STATUS_VISUAL_META: Record<InvoiceStatus, InvoiceStatusVisualMeta> = {
  OVERDUE: {
    label: 'Quá hạn',
    leftBorderClass: 'border-l-4 border-l-danger',
    pillClassName: 'bg-danger-soft border border-danger-border text-danger',
    remainingAmountClass: 'text-danger font-bold',
  },
  PARTIALLY_PAID: {
    label: 'Đã thanh toán một phần',
    leftBorderClass: 'border-l-4 border-l-brand-500',
    pillClassName: 'bg-brand-50 border border-brand-200 text-brand-600',
    remainingAmountClass: 'text-brand-500 font-bold',
  },
  ISSUED: {
    label: 'Chưa thanh toán',
    leftBorderClass: 'border-l-4 border-l-warning',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    remainingAmountClass: 'text-text-primary font-bold',
  },
  PAID: {
    label: 'Đã thanh toán đủ',
    leftBorderClass: 'border-l-4 border-l-success',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    remainingAmountClass: 'text-text-muted font-semibold',
  },
};

export const INVOICE_TYPE_BADGE_LABELS: Record<InvoiceType, string | null> = {
  MONTHLY: null,
  ADJUSTMENT: 'HĐ điều chỉnh',
  LIQUIDATION: 'Tất toán cọc',
};

export const INVOICE_VIEWER_ROLE_META: Record<
  InvoiceViewerRole,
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

export const INVOICE_PAYMENT_RECONCILIATION_NOTICE = {
  title: 'Lưu ý về xác nhận thanh toán',
  description:
    'Số tiền "Đã thanh toán" chỉ ghi nhận các giao dịch đã được Chủ trọ xác nhận đối soát trên hệ thống RentMate. Trạng thái hóa đơn sẽ tự động chuyển sang "Đã thanh toán đủ" khi số tiền còn nợ bằng 0 ₫. Mọi thắc mắc về số liệu chỉ số điện/nước vui lòng liên hệ trực tiếp chủ trọ qua chức năng trao đổi trước khi chuyển khoản.',
} as const;
