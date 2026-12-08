import type {
  ContractRenewalLifecycleStatus,
  RenewalDurationPresetOption,
} from './types';

export const RENEWAL_PRESET_OPTIONS: RenewalDurationPresetOption[] = [
  { months: 6, label: '+ 6 tháng' },
  { months: 12, label: '+ 12 tháng' },
];

export const CONTRACT_RENEWAL_STATUS_LABELS: Record<ContractRenewalLifecycleStatus, string> = {
  ACTIVE: 'Đang hiệu lực',
  EXPIRED: 'Đã hết hạn',
  RENEWED: 'Đã gia hạn',
  LIQUIDATING: 'Đang thanh lý',
  TERMINATED: 'Đã thanh lý',
  CANCELLED: 'Đã hủy',
  DRAFT: 'Bản nháp',
  PENDING_TENANT_CONFIRMATION: 'Chờ xác nhận',
  AWAITING_DEPOSIT: 'Chờ thanh toán cọc',
  DEPOSIT_CONFIRMED: 'Đã xác nhận cọc',
};
