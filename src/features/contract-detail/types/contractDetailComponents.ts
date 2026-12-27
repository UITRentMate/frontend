import type {
  ContractCoResidentMember,
  ContractDetail,
  ContractFinancialSummary,
  ContractHandoverMeterReading,
  ContractLandlordParty,
  ContractLeaseTerms,
  ContractLifecycleStatus,
  ContractPrimaryTenantParty,
  ContractRoomSummary,
  ContractViewerRole,
} from './contractDetail.types';

export interface ContractDetailHeaderProps {
  contractCode: string;
  roomTitle: string;
  status: ContractLifecycleStatus;
  viewerRole: ContractViewerRole;
  billingCycleLabel: string;
}

export interface ContractStakeholdersSectionProps {
  contractId: string;
  room: ContractRoomSummary;
  landlord: ContractLandlordParty;
  primaryTenant: ContractPrimaryTenantParty;
  coResidents: ContractCoResidentMember[];
  onMessageLandlord: () => void;
}

export interface ContractCoResidentsRowProps {
  contractId: string;
  room: ContractRoomSummary;
  coResidents: ContractCoResidentMember[];
}

export interface ContractLeaseClausesSectionProps {
  leaseTerms: ContractLeaseTerms;
  isFullClausesExpanded: boolean;
  onToggleFullClauses: () => void;
}

export interface ContractHandoverMetersSectionProps {
  handoverMeters: ContractHandoverMeterReading | null;
  handoverPhotos?: {
    electricPhotoUrl: string;
    waterPhotoUrl: string;
  } | null;
}

export interface ContractFinancialSummaryCardProps {
  financials: ContractFinancialSummary;
}

export interface ContractActionsCardProps {
  contract: ContractDetail;
  onRequestRenewal: () => void;
  onRequestTermination: () => void;
  onConfirmContractInfo: () => void;
}
