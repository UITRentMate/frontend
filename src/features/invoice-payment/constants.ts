import type {
  InvoicePaymentStatus,
  InvoicePaymentStatusBadgeMeta,
} from './types';

export const INVOICE_PAYMENT_STATUS_META: Record<
  InvoicePaymentStatus,
  InvoicePaymentStatusBadgeMeta
> = {
  OVERDUE: {
    label: 'Quá hạn',
    pillClassName: 'bg-danger-soft border-danger-border text-danger',
  },
  PARTIALLY_PAID: {
    label: 'Đã thanh toán một phần',
    pillClassName: 'bg-warning-soft border-warning-border text-warning-text',
  },
  ISSUED: {
    label: 'Chưa thanh toán',
    pillClassName: 'bg-info-soft border-info-border text-settled-text',
  },
  PAID: {
    label: 'Đã thanh toán đủ',
    pillClassName: 'bg-secondary-50 border-success-border text-secondary-700',
  },
  CANCELLED: {
    label: 'Đã hủy',
    pillClassName: 'bg-surface-muted border-border-subtle text-text-muted',
  },
};

export const INVOICE_PAYMENT_GUIDE_STEPS: readonly string[] = [
  'Quét mã QR hoặc nhập thông tin tài khoản để chuyển khoản.',
  'Nhập đúng nội dung chuyển khoản được hiển thị.',
  'Gửi thông tin thanh toán cho chủ trọ qua Zalo để đối soát.',
];

export const INVOICE_PAYMENT_PARTIAL_NOTE =
  'Bạn có thể thanh toán toàn bộ hoặc một phần số tiền còn nợ. Chủ trọ sẽ xác nhận số tiền thực nhận.';

export const INVOICE_PAYMENT_AS02_NOTICE =
  'RentMate không tự động đọc tin nhắn Zalo hoặc tự động đổi trạng thái hóa đơn. Số tiền "Đã thanh toán" và trạng thái hóa đơn chỉ được cập nhật sau khi Chủ trọ trực tiếp kiểm tra tài khoản và xác nhận đối soát trên hệ thống.';
