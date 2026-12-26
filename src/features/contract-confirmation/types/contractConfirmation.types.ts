export type ContractConfirmationStatus =
  | 'DRAFT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'AWAITING_DEPOSIT'
  | 'DEPOSIT_CONFIRMED'
  | 'ACTIVE'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'RENEWED';

export type ContractConfirmationViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type ContractConfirmationStatusTone =
  | 'warning'
  | 'success'
  | 'settled'
  | 'danger'
  | 'muted';

export interface ContractConfirmationStatusMeta {
  label: string;
  tone: ContractConfirmationStatusTone;
}

export interface ContractConfirmationRoomSnapshot {
  id: string;
  roomCode: string;
  title: string;
  address: string;
  imageUrl?: string;
  expectedHandoverDate: string;
  readinessLabel: string;
}

export interface ContractConfirmationLandlord {
  id: string;
  name: string;
}

export interface ContractConfirmationLeaseSummary {
  startDate: string;
  endDate: string;
  durationMonths: number;
  registeredOccupantsCount: number;
  coResidentNames: string[];
  monthlyRent: number;
  depositAmount: number;
  depositPolicyNote: string;
  fixedServiceFeeTotal: number;
  summaryClauses: string[];
  fullClauses: string[];
}

export interface ContractConfirmationInitialMeters {
  electricityInitialKwh: number | null;
  waterInitialM3: number | null;
  electricityRatePerKwh: number;
  waterRatePerM3: number;
  meterBasisNote: string;
}

export interface ContractConfirmationDetail {
  id: string;
  contractCode: string;
  status: ContractConfirmationStatus;
  viewerRole: ContractConfirmationViewerRole;
  room: ContractConfirmationRoomSnapshot;
  landlord: ContractConfirmationLandlord;
  primaryTenantName: string;
  leaseSummary: ContractConfirmationLeaseSummary;
  initialMeters: ContractConfirmationInitialMeters;
  legalDisclaimer: string;
}

export interface AcceptContractTermsPayload {
  contractId: string;
  isTermsConfirmed: boolean;
}

export interface AcceptContractTermsResponse {
  contractId: string;
  contractCode: string;
  nextStatus: 'AWAITING_DEPOSIT' | 'DEPOSIT_CONFIRMED';
  acceptedAt: string;
  depositDeadlineHours: number;
  message: string;
}

export interface RequestContractRevisionPayload {
  contractId: string;
  note: string;
}

export interface RequestContractRevisionResponse {
  contractId: string;
  contractCode: string;
  nextStatus: 'DRAFT';
  submittedNote: string;
  requestedAt: string;
  message: string;
}

export type ContractConfirmationSubmissionResult =
  | { kind: 'ACCEPTED'; data: AcceptContractTermsResponse }
  | { kind: 'REVISION_REQUESTED'; data: RequestContractRevisionResponse };
