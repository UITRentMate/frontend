export type ContractRenewalLifecycleStatus =
  | 'ACTIVE'
  | 'EXPIRED'
  | 'RENEWED'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'CANCELLED'
  | 'DRAFT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'AWAITING_DEPOSIT'
  | 'DEPOSIT_CONFIRMED';

export type ContractRenewalViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type RenewalRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export type RenewalPresetMonths = 6 | 12;

export interface RenewalDurationPresetOption {
  months: RenewalPresetMonths;
  label: string;
}

export interface ContractRenewalPartySummary {
  id: string;
  name: string;
}

export interface ContractRenewalRoomSummary {
  id: string;
  roomCode: string;
  title: string;
  address: string;
}

export interface ExistingRenewalProposal {
  id: string;
  requestedById?: string;
  status: RenewalRequestStatus;
  proposedEndDate: string;
  proposedRent?: number | null;
  estimatedDurationLabel: string;
  note: string | null;
  submittedAt: string;
  newContractId?: string | null;
}

export interface ContractRenewalContext {
  id: string;
  contractCode: string;
  status: ContractRenewalLifecycleStatus;
  viewerRole: ContractRenewalViewerRole;
  daysRemaining: number | null;
  renewalWindowDays: number;
  pendingMoveout: boolean;
  hasOverdueInvoices: boolean;
  room: ContractRenewalRoomSummary;
  primaryTenant: ContractRenewalPartySummary;
  landlord: ContractRenewalPartySummary;
  startDate: string;
  endDate: string;
  durationMonths: number;
  paperSignedDate: string;
  monthlyRent: number;
  depositAmount: number;
  activeRenewal: ExistingRenewalProposal | null;
}

export interface CreateContractRenewalPayload {
  contractId: string;
  proposedEndDate: string;
  note?: string;
}

export interface CreateContractRenewalResponse {
  renewalId: string;
  contractId: string;
  contractCode: string;
  status: 'PENDING';
  proposedEndDate: string;
  estimatedDurationLabel: string;
  note: string | null;
  submittedAt: string;
  message: string;
}

export interface CancelContractRenewalPayload {
  contractId: string;
  renewalId: string;
}

export interface CancelContractRenewalResponse {
  renewalId: string;
  contractId: string;
  status: 'CANCELLED';
  cancelledAt: string;
  message: string;
}
