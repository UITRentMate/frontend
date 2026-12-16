import type {
  PaymentHistoryFilterOption,
  PaymentHistoryFilterStatus,
  PaymentHistoryStatus,
  PaymentHistoryStatusMeta,
} from './types';

export const PAYMENT_HISTORY_STATUS_META: Record<
  PaymentHistoryStatus,
  PaymentHistoryStatusMeta
> = {
  PENDING: {
    label: 'Chờ xác nhận',
    subLabel: 'Chờ chủ trọ đối soát',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
    subTextClassName: 'text-warning-text',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    subLabel: 'Chủ trọ đã nhận tiền',
    pillClassName: 'bg-secondary-50 border border-success-border text-secondary-700',
    dotClassName: 'bg-secondary-500',
    subTextClassName: 'text-secondary-700',
  },
  REJECTED: {
    label: 'Từ chối',
    subLabel: 'Chủ trọ từ chối đối soát',
    pillClassName: 'bg-danger-soft border border-danger-border text-danger',
    dotClassName: 'bg-danger',
    subTextClassName: 'text-danger',
  },
};

export const PAYMENT_HISTORY_STATUS_FILTER_OPTIONS: readonly PaymentHistoryFilterOption<PaymentHistoryFilterStatus>[] =
  [
    { value: 'ALL', label: 'Tất cả kết quả' },
    { value: 'PENDING', label: 'Chờ xác nhận' },
    { value: 'CONFIRMED', label: 'Đã xác nhận' },
    { value: 'REJECTED', label: 'Từ chối' },
  ];
