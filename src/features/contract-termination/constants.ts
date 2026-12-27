import type {
  ContractTerminationLifecycleStatus,
  TerminationReasonOption,
} from './types';

export const TERMINATION_REASON_OPTIONS: TerminationReasonOption[] = [
  { value: '', label: 'Chọn lý do trả phòng (Tùy chọn)' },
  { value: 'CONTRACT_EXPIRY', label: 'Hết hạn hợp đồng' },
  { value: 'RELOCATION', label: 'Chuyển nơi học tập hoặc công tác' },
  { value: 'ROOM_CHANGE', label: 'Thay đổi nhu cầu diện tích hoặc ở ghép' },
  { value: 'FINANCIAL', label: 'Điều chỉnh kế hoạch tài chính cá nhân' },
  { value: 'OTHER', label: 'Lý do cá nhân khác' },
];

export const CONTRACT_TERMINATION_STATUS_LABELS: Record<
  ContractTerminationLifecycleStatus,
  string
> = {
  ACTIVE: 'Đang hiệu lực',
  EXPIRED: 'Đã hết hạn',
  LIQUIDATING: 'Đang thanh lý',
  TERMINATED: 'Đã thanh lý',
  CANCELLED: 'Đã hủy',
  RENEWED: 'Đã gia hạn',
  DRAFT: 'Bản nháp',
  PENDING_TENANT_CONFIRMATION: 'Chờ xác nhận',
  AWAITING_DEPOSIT: 'Chờ thanh toán cọc',
  DEPOSIT_CONFIRMED: 'Đã xác nhận cọc',
};
