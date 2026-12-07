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
  room: ContractRoomSummary;
  landlord: ContractLandlordParty;
  primaryTenant: ContractPrimaryTenantParty;
  coResidents: ContractCoResidentMember[];
  isCoResidentsExpanded: boolean;
  onToggleCoResidents: () => void;
  onMessageLandlord: () => void;
}

export interface ContractCoResidentsRowProps {
  room: ContractRoomSummary;
  coResidents: ContractCoResidentMember[];
  isExpanded: boolean;
  onToggle: () => void;
}

export interface ContractLeaseClausesSectionProps {
  leaseTerms: ContractLeaseTerms;
  isFullClausesExpanded: boolean;
  onToggleFullClauses: () => void;
}

export interface ContractHandoverMetersSectionProps {
  handoverMeters: ContractHandoverMeterReading | null;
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
