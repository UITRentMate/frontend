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
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'PENDING_TENANT_CONFIRMATION', label: 'Chờ khách xác nhận' },
  { value: 'AWAITING_DEPOSIT', label: 'Chờ nộp cọc' },
  { value: 'DEPOSIT_CONFIRMED', label: 'Đã xác nhận cọc' },
  { value: 'ACTIVE', label: 'Đang hiệu lực' },
  { value: 'RENEWED', label: 'Đã gia hạn' },
  { value: 'LIQUIDATING', label: 'Đang thanh lý' },
  { value: 'TERMINATED', label: 'Đã thanh lý' },
  { value: 'EXPIRED', label: 'Hết hạn giữ chỗ' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const CONTRACT_STATUS_META: Record<ContractStatus, ContractStatusVisualMeta> = {
  ACTIVE: {
    label: 'Đang hiệu lực',
    pillClassName: 'bg-secondary-50 border border-secondary-200 text-secondary-700',
    dotClassName: 'bg-secondary-600',
  },
  DEPOSIT_CONFIRMED: {
    label: 'Đã xác nhận cọc',
    pillClassName: 'bg-brand-50 border border-brand-200 text-brand-700',
    dotClassName: 'bg-brand-500',
  },
  AWAITING_DEPOSIT: {
    label: 'Chờ nộp cọc',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
  },
  PENDING_TENANT_CONFIRMATION: {
    label: 'Chờ khách xác nhận',
    pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
    dotClassName: 'bg-warning',
  },
  DRAFT: {
    label: 'Bản nháp',
    pillClassName: 'bg-canvas border border-border-subtle text-text-secondary',
    dotClassName: 'bg-text-disabled',
  },
  EXPIRED: {
    label: 'Hết hạn giữ chỗ',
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
    label: 'Chủ trọ',
    badgeClassName: 'bg-brand-50 text-brand-700',
  },
};
