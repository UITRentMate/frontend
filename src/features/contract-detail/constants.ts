import type {
  ContractDepositRecordStatus,
  ContractLifecycleStatus,
  ContractStatusBadgeMeta,
  ContractViewerRole,
} from './types';

export const CONTRACT_STATUS_BADGE_MAP: Record<ContractLifecycleStatus, ContractStatusBadgeMeta> = {
  ACTIVE: {
    label: 'Đang hiệu lực',
    tone: 'success',
  },
  DEPOSIT_CONFIRMED: {
    label: 'Đã xác nhận tiền cọc',
    tone: 'settled',
  },
  PENDING_TENANT_CONFIRMATION: {
    label: 'Chờ xác nhận thông tin',
    tone: 'warning',
  },
  AWAITING_DEPOSIT: {
    label: 'Chờ thanh toán tiền cọc',
    tone: 'warning',
  },
  DRAFT: {
    label: 'Bản nháp hợp đồng',
    tone: 'muted',
  },
  LIQUIDATING: {
    label: 'Đang thanh lý',
    tone: 'settled',
  },
  RENEWED: {
    label: 'Đã gia hạn',
    tone: 'settled',
  },
  EXPIRED: {
    label: 'Đã hết hạn',
    tone: 'expired',
  },
  TERMINATED: {
    label: 'Đã thanh lý',
    tone: 'muted',
  },
  CANCELLED: {
    label: 'Đã hủy',
    tone: 'danger',
  },
};

export const CONTRACT_VIEWER_ROLE_LABELS: Record<ContractViewerRole, string> = {
  PRIMARY_TENANT: 'Chủ hợp đồng',
  CO_RESIDENT: 'Người ở cùng',
  LANDLORD: 'Chủ trọ',
};

export const CONTRACT_DEPOSIT_STATUS_LABELS: Record<ContractDepositRecordStatus, string> = {
  COLLECTED: 'Đã thu & lưu hồ sơ',
  AWAITING_DEPOSIT: 'Chờ thu tiền cọc',
  REFUNDED: 'Đã đối soát hoàn cọc',
};
