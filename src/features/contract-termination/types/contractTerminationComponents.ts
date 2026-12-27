import type {
  ContractTerminationContext,
  ExistingTerminationNotice,
  TerminationReasonCode,
  TerminationReasonOption,
} from './contractTermination.types';

export interface ContractTerminationBreadcrumbHeaderProps {
  contractId: string;
  contractCode?: string;
}

export interface TerminationContractSummaryCardProps {
  contract: ContractTerminationContext;
  resolvedTenantName: string;
}

export interface TerminationReasonSelectProps {
  options: TerminationReasonOption[];
  selectedValue: TerminationReasonCode;
  disabled: boolean;
  onSelect: (value: TerminationReasonCode) => void;
}

export interface TerminationDateFieldProps {
  minimumNoticeDays: number;
  todayFormatted: string;
  earliestStandardDate: string;
  plannedMoveout: string;
  dateError: string | null;
  isShortNoticeWarning: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export interface LiquidationProgressTrackerProps {
  depositAmount: number;
  settlementStatusNote: string;
  hasLiquidationStatement: boolean;
  hasSubmittedNotice: boolean;
  onViewLiquidation: () => void;
}

export interface TerminationRequestFormCardProps {
  contract: ContractTerminationContext;
  todayFormatted: string;
  earliestStandardDate: string;
  plannedMoveout: string;
  dateError: string | null;
  isShortNoticeWarning: boolean;
  reasonOptions: TerminationReasonOption[];
  selectedReason: TerminationReasonCode;
  note: string;
  noteError: string | null;
  ineligibleReason: string | null;
  canSubmit: boolean;
  isSubmitting: boolean;
  onPlannedMoveoutChange: (value: string) => void;
  onPlannedMoveoutBlur: () => void;
  onReasonChange: (value: TerminationReasonCode) => void;
  onNoteChange: (value: string) => void;
  onNoteBlur: () => void;
  onViewLiquidation: () => void;
  onSubmit: () => void;
  onBack: () => void;
}

export interface ContractTerminationSuccessViewProps {
  notice: ExistingTerminationNotice;
  contract: ContractTerminationContext;
  onReviewContract: () => void;
}
