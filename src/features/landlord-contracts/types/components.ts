import type {
  ContractDurationFilter,
  HandoverContractInput,
  LandlordContractItem,
  LandlordContractMutationAction,
  LandlordContractTab,
  LandlordContractsOverview,
  RenewalContractInput,
  SettleDepositInput,
  CreateOrUpdateContractInput,
  UnilateralTerminateInput,
} from './models';

export type ContractModalKind =
  | 'detail'
  | 'create'
  | 'renew'
  | 'handover'
  | 'settle'
  | 'unilateral';

export interface ActiveContractModal {
  kind: ContractModalKind;
  contractId?: string;
}

export interface ContractsHeroBannerProps {
  onExportReport: () => void;
  onOpenCreateContract: () => void;
}

export interface ContractsKpiStripProps {
  overview: LandlordContractsOverview;
  onSelectTab: (tab: LandlordContractTab) => void;
}

export interface ContractsToolbarProps {
  activeTab: LandlordContractTab;
  tabCounts: Record<LandlordContractTab, number>;
  searchQuery: string;
  durationFilter: ContractDurationFilter;
  floorFilter: string;
  floors: number[];
  onTabChange: (tab: LandlordContractTab) => void;
  onSearchChange: (value: string) => void;
  onDurationFilterChange: (value: ContractDurationFilter) => void;
  onFloorFilterChange: (value: string) => void;
  onResetFilters: () => void;
}

export interface ContractsTableProps {
  contracts: LandlordContractItem[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  pendingActionsByTarget: Record<string, LandlordContractMutationAction>;
  onPageChange: (page: number) => void;
  onOpenModal: (kind: ContractModalKind, contractId: string) => void;
  onPrintContract: (contract: LandlordContractItem) => void;
  onResetFilters: () => void;
}

export interface UnilateralTerminationModalProps {
  contract: LandlordContractItem | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (input: UnilateralTerminateInput) => void;
}

export interface DepositSettlementModalProps {
  contract: LandlordContractItem | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSaveDraft: (input: SettleDepositInput) => void;
  onComplete: (input: SettleDepositInput) => void;
}

export interface ContractRenewalModalProps {
  contract: LandlordContractItem | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onViewContractDetail: (contractId: string) => void;
  onSaveDraft: (input: RenewalContractInput) => void;
  onSubmit: (input: RenewalContractInput) => void;
}

export interface HandoverInspectionModalProps {
  contract: LandlordContractItem | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSaveDraft: (input: HandoverContractInput) => void;
  onComplete: (input: HandoverContractInput) => void;
}

export interface ContractDetailA4ModalProps {
  isOpen: boolean;
  contract: LandlordContractItem | null;
  propertyName: string;
  landlordName: string;
  landlordCccdMasked: string;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSaveDraft: (input: CreateOrUpdateContractInput) => void;
  onSignAndSend: (input: CreateOrUpdateContractInput) => void;
}

export interface ContractA4LivePreviewProps {
  showHistory: boolean;
  displayCode: string;
  contract: LandlordContractItem | null;
  form: CreateOrUpdateContractInput;
  propertyName: string;
  landlordName: string;
  landlordCccdMasked: string;
}
