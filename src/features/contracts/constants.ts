import type {
  ContractRoleBadgeMeta,
  ContractStatus,
  ContractStatusFilterOption,
  ContractStatusVisualMeta,
  ContractViewerRole,
} from './types';

export { CONTRACTS_PAGE_SIZE } from './utils/validation';

export const CONTRACT_STATUS_FILTER_OPTIONS: ContractStatusFilterOption[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Đang hiệu lực' },
  { value: 'DEPOSIT_CONFIRMED', label: 'Chờ ký bên ngoài' },
  { value: 'PENDING_TENANT_CONFIRMATION', label: 'Nháp' },
  { value: 'EXPIRED', label: 'Hết hạn' },
  { value: 'TERMINATED', label: 'Đã thanh lý' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const CONTRACT_STATUS_META: Record<ContractStatus, ContractStatusVisualMeta> = {
  ACTIVE: {
    label: 'Đang hiệu lực',
    pillClassName: 'bg-secondary-50 border border-secondary-200 text-secondary-700',
    dotClassName: 'bg-secondary-600',
  },
  DEPOSIT_CONFIRMED: {
    label: 'Chờ ký bên ngoài',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
  },
  AWAITING_DEPOSIT: {
    label: 'Chờ đặt cọc',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
  },
  PENDING_TENANT_CONFIRMATION: {
    label: 'Nháp',
    pillClassName: 'bg-canvas border border-border-subtle text-text-secondary',
    dotClassName: 'bg-text-disabled',
  },
  DRAFT: {
    label: 'Nháp',
    pillClassName: 'bg-canvas border border-border-subtle text-text-secondary',
    dotClassName: 'bg-text-disabled',
  },
  EXPIRED: {
    label: 'Hết hạn',
    pillClassName: 'bg-expired-soft border border-expired-border text-expired-text',
    dotClassName: 'bg-expired',
  },
  LIQUIDATING: {
    label: 'Đang thanh lý',
    pillClassName: 'bg-settled-soft border border-settled-border text-settled-text',
    dotClassName: 'bg-settled',
  },
  TERMINATED: {
    label: 'Đã thanh lý',
    pillClassName: 'bg-settled-soft border border-settled-border text-settled-text',
    dotClassName: 'bg-settled',
  },
  RENEWED: {
    label: 'Đã gia hạn',
    pillClassName: 'bg-settled-soft border border-settled-border text-settled-text',
    dotClassName: 'bg-settled',
  },
  CANCELLED: {
    label: 'Đã hủy',
    pillClassName: 'bg-danger-soft border border-danger-border text-danger',
    dotClassName: 'bg-danger',
  },
};

export const CONTRACT_VIEWER_ROLE_META: Record<ContractViewerRole, ContractRoleBadgeMeta> = {
  PRIMARY_TENANT: {
    label: 'Chủ hợp đồng',
    badgeClassName: 'bg-brand-50 text-brand-500',
  },
  CO_RESIDENT: {
    label: 'Người ở cùng',
    badgeClassName: 'bg-canvas border border-border-subtle text-text-secondary',
  },
  LANDLORD: {
    label: 'Chủ nhà trọ',
    badgeClassName: 'bg-brand-50 text-brand-700',
  },
};
