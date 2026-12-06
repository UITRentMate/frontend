export type ContractLifecycleStatus =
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

export type ContractViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type ContractStatusTone = 'success' | 'warning' | 'settled' | 'expired' | 'danger' | 'muted';

export type ContractDepositRecordStatus = 'COLLECTED' | 'AWAITING_DEPOSIT' | 'REFUNDED';

export interface ContractStatusBadgeMeta {
  label: string;
  tone: ContractStatusTone;
}

export interface ContractStatusBadgeStyle {
  pill: string;
  dot: string;
}

export interface ContractRoomSummary {
  id: string;
  roomCode: string;
  title: string;
  address: string;
  maxOccupants: number;
  currentOccupants: number;
}

export interface ContractLandlordParty {
  id: string;
  name: string;
  isIdentityVerified: boolean;
}

export interface ContractPrimaryTenantParty {
  id: string;
  name: string;
  roleDescription: string;
  legalBadgeLabel: string;
}

export interface ContractCoResidentMember {
  id: string;
  name: string;
  joinedDate: string;
  relationshipLabel: string;
}

export interface ContractServiceFeeItem {
  id: string;
  name: string;
  amount: number;
}

export interface ContractHandoverMeterReading {
  electricityInitialKwh: number;
  waterInitialM3: number;
  recordedDate: string;
  note: string;
}

export interface ContractLeaseTerms {
  startDate: string;
  endDate: string;
  durationMonths: number;
  paperSignedDate: string | null;
  billingCycleLabel: string;
  summaryClauses: string[];
  fullClauses: string[];
}

export interface ContractFinancialSummary {
  monthlyRent: number;
  serviceFees: ContractServiceFeeItem[];
  serviceFeeDescription: string;
  depositAmount: number;
  depositMonthsEquivalent: number;
  depositStatus: ContractDepositRecordStatus;
  depositNote: string;
  electricityRatePerKwh: number;
  waterRatePerM3: number;
}

export interface ContractDetail {
  id: string;
  contractCode: string;
  status: ContractLifecycleStatus;
  viewerRole: ContractViewerRole;
  daysRemaining: number | null;
  renewalWindowDays: number;
  terminationNoticeDays: number;
  room: ContractRoomSummary;
  landlord: ContractLandlordParty;
  primaryTenant: ContractPrimaryTenantParty;
  coResidents: ContractCoResidentMember[];
  leaseTerms: ContractLeaseTerms;
  handoverMeters: ContractHandoverMeterReading | null;
  financials: ContractFinancialSummary;
}
