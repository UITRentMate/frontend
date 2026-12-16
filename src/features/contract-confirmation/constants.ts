import type {
  ContractConfirmationStatus,
  ContractConfirmationStatusMeta,
  ContractConfirmationViewerRole,
} from './types';

export {
  REVISION_NOTE_MAX_LENGTH,
  REVISION_NOTE_MIN_LENGTH,
} from './utils/validation';
export const DEFAULT_DEPOSIT_DEADLINE_HOURS = 72;

export const CONTRACT_CONFIRMATION_STATUS_MAP: Record<
  ContractConfirmationStatus,
  ContractConfirmationStatusMeta
> = {
  PENDING_TENANT_CONFIRMATION: {
    label: 'Trạng thái: Nháp',
    tone: 'warning',
  },
  DRAFT: {
    label: 'Trạng thái: Đang chỉnh sửa nháp',
    tone: 'warning',
  },
  AWAITING_DEPOSIT: {
    label: 'Trạng thái: Chờ thanh toán cọc',
    tone: 'settled',
  },
  DEPOSIT_CONFIRMED: {
    label: 'Trạng thái: Đã xác nhận cọc',
    tone: 'success',
  },
  ACTIVE: {
    label: 'Trạng thái: Đang hiệu lực',
    tone: 'success',
  },
  LIQUIDATING: {
    label: 'Trạng thái: Đang thanh lý',
    tone: 'settled',
  },
  RENEWED: {
    label: 'Trạng thái: Đã gia hạn',
    tone: 'settled',
  },
  EXPIRED: {
    label: 'Trạng thái: Đã hết hạn',
    tone: 'muted',
  },
  TERMINATED: {
    label: 'Trạng thái: Đã thanh lý',
    tone: 'muted',
  },
  CANCELLED: {
    label: 'Trạng thái: Đã hủy',
    tone: 'danger',
  },
};

export const CONTRACT_CONFIRMATION_ROLE_LABELS: Record<ContractConfirmationViewerRole, string> = {
  PRIMARY_TENANT: 'Vai trò: Chủ hợp đồng',
  CO_RESIDENT: 'Vai trò: Người ở cùng (Chỉ xem)',
  LANDLORD: 'Vai trò: Chủ trọ',
};
