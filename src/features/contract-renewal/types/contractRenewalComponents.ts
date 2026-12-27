import type {
  ContractRenewalContext,
  ExistingRenewalProposal,
  RenewalDurationPresetOption,
  RenewalPresetMonths,
} from './contractRenewal.types';

export interface ContractRenewalBreadcrumbHeaderProps {
  contractId: string;
  contractCode: string;
}

export interface CurrentContractSummaryCardProps {
  contract: ContractRenewalContext;
  resolvedTenantName: string;
}

export interface RenewalDurationFieldGroupProps {
  currentEndDate: string;
  presetOptions: RenewalDurationPresetOption[];
  selectedPresetMonths: RenewalPresetMonths | null;
  proposedEndDate: string;
  dateError: string | null;
  estimatedDurationText: string | null;
  disabled: boolean;
  onSelectPreset: (months: RenewalPresetMonths) => void;
  onProposedEndDateChange: (value: string) => void;
  onProposedEndDateBlur: () => void;
}

export interface RenewalProposalFormCardProps {
  contract: ContractRenewalContext;
  presetOptions: RenewalDurationPresetOption[];
  selectedPresetMonths: RenewalPresetMonths | null;
  proposedEndDate: string;
  dateError: string | null;
  estimatedDurationText: string | null;
  note: string;
  noteError: string | null;
  canSubmit: boolean;
  ineligibleReason: string | null;
  isSubmitting: boolean;
  onSelectPreset: (months: RenewalPresetMonths) => void;
  onProposedEndDateChange: (value: string) => void;
  onProposedEndDateBlur: () => void;
  onNoteChange: (value: string) => void;
  onNoteBlur: () => void;
  onSubmit: () => void;
  onBack: () => void;
}

export interface ContractRenewalSuccessViewProps {
  renewal: ExistingRenewalProposal;
  contract: ContractRenewalContext;
  newContractId?: string | null;
  isCancelling: boolean;
  canCancel: boolean;
  canRespond?: boolean;
  isResponding?: boolean;
  proposedByOtherParty?: boolean;
  onRespondRenewal?: (decision: 'ACCEPTED' | 'REJECTED') => void;
  onReviewContract: () => void;
  onCancelRenewal: () => void;
}
