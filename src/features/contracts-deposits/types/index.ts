export type ContractLifecycleStatus =
  | 'DRAFT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'AWAITING_DEPOSIT'
  | 'DEPOSIT_CONFIRMED'
  | 'ACTIVE'
  | 'RENEWED'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'CANCELLED'
  | 'EXPIRED';

export type DepositReceiptStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export interface ContractServiceFeeDTO {
  feeName: string;
  monthlyAmount: number;
}

export interface ContractDTO {
  id: string;
  roomId: string;
  tenantId: string;
  rentalRequestId: string | null;
  startDate: string;
  endDate: string;
  status: ContractLifecycleStatus;
  rentSnapshot: number;
  depositSnapshot: number;
  electricityRate: number;
  waterRate: number;
  holdExpiresAt: string | null;
  depositDeadlineAt: string | null;
  cancellationReason: string | null;
  acceptedAt?: string | null;
  serviceFees: ContractServiceFeeDTO[];
  room?: {
    id: string;
    roomCode: string;
    maxOccupants?: number;
    property: {
      id: string;
      name: string;
    };
  };
  landlord?: {
    id: string;
    fullName: string;
  };
  tenant?: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface HandoverRecordDTO {
  id: string;
  contractId: string;
  handoverAt: string;
  electricityE0: number;
  waterW0: number;
  electricPhotoUrl: string;
  waterPhotoUrl: string;
}

export interface DepositReceiptDTO {
  id: string;
  contractId: string;
  amount: string;
  proofUrl: string;
  status: DepositReceiptStatus;
  submittedAt: string;
  confirmedById: string | null;
  confirmedAt: string | null;
  rejectionReason: string | null;
}

export interface ContractDetailResidentDTO {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'PRIMARY_TENANT' | 'CO_RESIDENT';
  joinedAt: string | null;
}

export interface ContractDetailDTO extends ContractDTO {
  renewedFromId: string | null;
  pendingMoveout: boolean;
  depositCarried: number;
  tenantNote: string | null;
  acceptedAt: string | null;
  activatedAt: string | null;
  handoverRecord: HandoverRecordDTO | null;
  depositReceipts: Omit<DepositReceiptDTO, 'contractId'>[];
  residents: ContractDetailResidentDTO[];
  room: {
    id: string;
    roomCode: string;
    maxOccupants?: number;
    property: {
      id: string;
      name: string;
    };
  };
}

export interface ContractsListQueryParams {
  status?: ContractLifecycleStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface DepositReminderResponse {
  contractId: string;
  sentAt: string;
  nextAllowedAt: string;
}

export interface PaginatedContractsResponse {
  items: ContractDetailDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface UpdateContractDraftRequest {
  startDate: string;
  endDate: string;
  serviceFees: ContractServiceFeeDTO[];
}

export interface RequestContractRevisionPayload {
  note: string;
}

export interface RecordContractHandoverPayload {
  electricityE0: string;
  waterW0: string;
  electricPhoto: File;
  waterPhoto: File;
}

export interface CancelContractHoldPayload {
  reason: string;
}

export interface SubmitDepositReceiptPayload {
  amount: string;
  proof: File;
}

export interface DepositReceiptListResponse {
  items: DepositReceiptDTO[];
}

export interface DepositReviewResponse {
  receipt: DepositReceiptDTO;
  contractStatus: 'AWAITING_DEPOSIT' | 'DEPOSIT_CONFIRMED';
  depositDeadlineAt: string | null;
}

export interface RejectDepositReceiptPayload {
  rejectionReason: string;
}
