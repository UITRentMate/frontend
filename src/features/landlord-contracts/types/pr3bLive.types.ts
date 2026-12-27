import type {
  ContractDetailDTO,
  RecordContractHandoverPayload,
  UpdateContractDraftRequest,
} from '@/features/contracts-deposits/types';
import type {
  LiquidationDeductionItemType,
  LiquidationTargetRoomStatus,
} from '@/features/termination-liquidation/types';

export interface EditableFeeRow {
  uid: string;
  feeName: string;
  monthlyAmount: string;
}

export interface ContractDetailA4ModalLiveProps {
  isOpen: boolean;
  isLoading: boolean;
  loadError?: string;
  contract: ContractDetailDTO | null;
  isPending: boolean;
  activeAction?: string | null;
  serverError: string;
  notice?: string;
  onClose: () => void;
  onRetryLoad: () => void;
  onUpdateDraft: (contractId: string, payload: UpdateContractDraftRequest) => void;
  onSendDraft: (contractId: string) => void;
  onOpenHandover: (contract: ContractDetailDTO) => void;
  onOpenRenewal: (contract: ContractDetailDTO) => void;
  onOpenSettlement: (contract: ContractDetailDTO) => void;
  onOpenUnilateral: (contract: ContractDetailDTO) => void;
  onActivate: (contractId: string) => void;
  onCancelHold: (contractId: string, reason: string) => void;
  onConfirmReceipt: (receiptId: string, contractId: string) => void;
  onRejectReceipt: (receiptId: string, contractId: string, rejectionReason: string) => void;
  onSendReminder: (contractId: string) => void;
}

export interface ContractDepositReceiptsSectionProps {
  contract: ContractDetailDTO;
  isPending: boolean;
  activeAction: string | null;
  rejectReceiptId: string | null;
  rejectReason: string;
  onSelectRejectReceipt: (receiptId: string) => void;
  onCancelReject: () => void;
  onRejectReasonChange: (value: string) => void;
  onSubmitReject: (event: React.FormEvent<HTMLFormElement>) => void;
  onConfirmReceipt: (receiptId: string, contractId: string) => void;
  onSendReminder: (contractId: string) => void;
}

export interface ContractsHeroBannerLiveProps {
  onExportReport: () => void;
  exportDisabled?: boolean;
}

export interface ContractsTableLiveProps {
  contracts: ContractDetailDTO[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  isFetching: boolean;
  isActionPending: boolean;
  onPageChange: (page: number) => void;
  onOpenDetail: (contractId: string) => void;
  onOpenHandover: (contract: ContractDetailDTO) => void;
  onOpenRenewal: (contract: ContractDetailDTO) => void;
  onOpenSettlement: (contract: ContractDetailDTO) => void;
  onActivateContract: (contractId: string) => void;
  onResetFilters: () => void;
}

export interface HandoverInspectionModalLiveProps {
  contract: ContractDetailDTO | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (contractId: string, payload: RecordContractHandoverPayload) => void;
}

export interface ContractRenewalModalLiveProps {
  contract: ContractDetailDTO | null;
  onClose: () => void;
  onSuccessNotice: (message: string) => void;
  onOpenContractDetail?: (contractId: string) => void;
}

export interface EditableDeductionRow {
  uid: string;
  itemType: LiquidationDeductionItemType;
  description: string;
  amount: string;
  evidenceFile: File | null;
  existingUrl: string;
}

export interface DepositSettlementModalLiveProps {
  contract: ContractDetailDTO | null;
  onClose: () => void;
  onSuccessNotice: (message: string) => void;
}

export interface UnilateralTerminationModalLiveProps {
  contract: ContractDetailDTO | null;
  onClose: () => void;
  onSuccessNotice: (message: string) => void;
}

export type SettlementRoomStatus = LiquidationTargetRoomStatus;
