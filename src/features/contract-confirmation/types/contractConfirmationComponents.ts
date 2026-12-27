import type {
  ContractConfirmationDetail,
  ContractConfirmationInitialMeters,
  ContractConfirmationLandlord,
  ContractConfirmationLeaseSummary,
  ContractConfirmationRoomSnapshot,
  ContractConfirmationStatus,
  ContractConfirmationSubmissionResult,
  ContractConfirmationViewerRole,
} from './contractConfirmation.types';

export interface ContractConfirmationBreadcrumbProps {
  contractId: string;
}

export interface ContractConfirmationHeaderCardProps {
  contractCode: string;
  status: ContractConfirmationStatus;
  viewerRole: ContractConfirmationViewerRole;
  room: ContractConfirmationRoomSnapshot;
}

export interface ContractInfoReviewCardProps {
  room: ContractConfirmationRoomSnapshot;
  landlord: ContractConfirmationLandlord;
  primaryTenantName: string;
  leaseSummary: ContractConfirmationLeaseSummary;
  isFullClausesExpanded: boolean;
  onToggleFullClauses: () => void;
  onMessageLandlord: () => void;
}

export interface ContractClausesAccordionProps {
  summaryClauses: string[];
  fullClauses: string[];
  isExpanded: boolean;
  onToggle: () => void;
}

export interface ContractInitialMetersSidebarProps {
  initialMeters: ContractConfirmationInitialMeters;
  legalDisclaimer: string;
}

export interface ContractActionControlsCardProps {
  canAct: boolean;
  viewerRole: ContractConfirmationViewerRole;
  status: ContractConfirmationStatus;
  isConfirmed: boolean;
  isAccepting: boolean;
  isReportingIssue: boolean;
  revisionNote: string;
  revisionNoteError: string | null;
  isRequestingRevision: boolean;
  onConfirmChange: (checked: boolean) => void;
  onSubmitAccept: () => void;
  onToggleReportIssue: () => void;
  onRevisionNoteChange: (value: string) => void;
  onRevisionNoteBlur: () => void;
  onSubmitRevision: () => void;
}

export interface ContractRevisionFeedbackPanelProps {
  revisionNote: string;
  revisionNoteError: string | null;
  isBusy: boolean;
  isRequestingRevision: boolean;
  onRevisionNoteChange: (value: string) => void;
  onRevisionNoteBlur: () => void;
  onSubmitRevision: () => void;
  onCancel: () => void;
}

export interface ContractConfirmationSuccessViewProps {
  result: ContractConfirmationSubmissionResult;
  contract: ContractConfirmationDetail;
  onReviewReadOnly: () => void;
}
