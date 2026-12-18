export type LandlordContractStatus =
  | 'active'
  | 'expiring_soon'
  | 'pending_handover'
  | 'settling_deposit'
  | 'overdue_violation'
  | 'ended';

export type LandlordContractTab =
  | 'all'
  | 'active'
  | 'expiring_soon'
  | 'handover_settling'
  | 'ended';

export type ContractDurationFilter = 'all' | '6' | '12' | 'other';

export type EquipmentConditionStatus = 'normal' | 'damaged' | 'lost';

export type RoomReleaseStatus = 'vacant' | 'maintenance';

export type RenewalTermOption = '6m' | '12m' | 'custom';

export interface ContractBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  transferNote: string;
}

export interface ContractTenantProfile {
  name: string;
  gender: string;
  initials: string;
  avatarUrl?: string;
  cccdMasked: string;
  cccdVerified: boolean;
  phone: string;
  email: string;
  occupantsCount: number;
  occupationTag: string;
  statusTag?: string;
  bankAccount: ContractBankAccount;
}

export interface ContractChangeLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  summary: string;
}

export interface HandoverChecklistItem {
  id: string;
  order: number;
  name: string;
  note: string;
  status: EquipmentConditionStatus;
  damageSummary?: string;
  repairCostVnd: number;
  regulationRef?: string;
  evidenceCount?: number;
}

export interface HandoverInspectionRecord {
  moveOutDateLabel: string;
  noticeRuleLabel: string;
  electricPrevReading: number;
  electricNewReading: number;
  electricPhotoLabel: string;
  electricPhotoUrl: string;
  waterPrevReading: number;
  waterNewReading: number;
  waterPhotoLabel: string;
  waterPhotoUrl: string;
  checklist: HandoverChecklistItem[];
  tenantConfirmed: boolean;
  completedAt?: string;
}

export interface SettlementDeductionItem {
  id: string;
  label: string;
  detail: string;
  amountVnd: number;
  badgeText?: string;
}

export interface SettlementDamageItem {
  id: string;
  label: string;
  amountVnd: number;
}

export interface ContractSettlementRecord {
  settlementCode: string;
  cycleLabel: string;
  handoverStatusLabel: string;
  proRatedRentLabel: string;
  proRatedRentAmountVnd: number;
  finalElectricLabel: string;
  finalElectricPhotoLabel: string;
  finalElectricAmountVnd: number;
  finalWaterLabel: string;
  finalWaterPhotoLabel: string;
  finalWaterAmountVnd: number;
  fixedServiceLabel: string;
  fixedServiceAmountVnd: number;
  priorDebtAmountVnd: number;
  damageItems: SettlementDamageItem[];
  receiptAttached: boolean;
  receiptTransactionCode: string;
  receiptTimestampLabel: string;
  receiptAmountVnd: number;
  releaseStatus: RoomReleaseStatus;
  bothPartiesAgreed: boolean;
  settledAt?: string;
}

export interface ContactAttemptLog {
  id: string;
  channel: string;
  sentAt: string;
  summary: string;
  result: string;
}

export interface UnilateralTerminationRecord {
  clauseRef: string;
  overdueDays: number;
  liquidationInvoiceOverdueDays: number;
  legalBasisBullets: string[];
  inspectionPdfName: string;
  inspectionPdfUploaded: boolean;
  inspectionPdfSignerNote: string;
  roomConditionPhotos: string[];
  contactAttemptLogs: ContactAttemptLog[];
  contactConfirmed: boolean;
  landlordDeclared: boolean;
  terminatedAt?: string;
}

export interface RenewalProposalDraft {
  termOption: RenewalTermOption;
  customEndDateIso: string;
  newMonthlyRentVnd: number;
  newDepositVnd: number;
  extraAgreement: string;
  submittedAt?: string;
}

export interface LandlordContractItem {
  id: string;
  contractCode: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  areaM2: number;
  propertyName: string;
  signedDateLabel: string;
  subLabel: string;
  tenant: ContractTenantProfile;
  startDateIso: string;
  endDateIso: string;
  durationMonths: number;
  progressPercent: number;
  daysRemainingLabel: string;
  scheduleSummary: string;
  scheduleAlertText?: string;
  monthlyRentVnd: number;
  depositVnd: number;
  depositTagLabel?: string;
  debtAccumulatedVnd: number;
  electricityRateVnd: number;
  waterRateVnd: number;
  serviceFeesLabel: string;
  paymentDueDayLabel: string;
  initialElectricReading: number;
  initialWaterReading: number;
  electricMeterPhotoUrl: string;
  waterMeterPhotoUrl: string;
  includePropertyRules: boolean;
  extraAgreement: string;
  isDraft: boolean;
  landlordSignerName: string;
  signedByLandlordLabel: string;
  signedHash: string;
  status: LandlordContractStatus;
  changeLogs: ContractChangeLogEntry[];
  handover: HandoverInspectionRecord;
  settlement: SettlementDepositDraftOrRecord;
  unilateralTermination: UnilateralTerminationRecord;
  renewalDraft: RenewalProposalDraft;
}

export type SettlementDepositDraftOrRecord = ContractSettlementRecord;

export interface LandlordContractsSummary {
  totalActiveCount: number;
  totalDepositHeldVnd: number;
  expiringSoonCount: number;
  handoverAndSettlingCount: number;
  overdueViolationCount: number;
  totalContractsCount: number;
}

export interface LandlordContractsOverview {
  propertyName: string;
  landlordName: string;
  landlordCccdMasked: string;
  todayDateIso: string;
  summary: LandlordContractsSummary;
  contracts: LandlordContractItem[];
}

export type LandlordContractMutationAction =
  | 'create-contract'
  | 'save-draft'
  | 'sign-contract'
  | 'save-renewal-draft'
  | 'submit-renewal'
  | 'save-handover-draft'
  | 'complete-handover'
  | 'save-settlement-draft'
  | 'complete-settlement'
  | 'unilateral-terminate';

export interface CreateOrUpdateContractInput {
  contractId?: string;
  roomCode: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  tenantCccd: string;
  durationMonths: number;
  startDateIso: string;
  endDateIso: string;
  monthlyRentVnd: number;
  depositVnd: number;
  electricityRateVnd: number;
  waterRateVnd: number;
  paymentDueDayLabel: string;
  initialElectricReading: number;
  initialWaterReading: number;
  electricMeterPhotoUrl?: string;
  waterMeterPhotoUrl?: string;
  includePropertyRules: boolean;
  extraAgreement: string;
}

export interface RenewalContractInput {
  contractId: string;
  termOption: RenewalTermOption;
  newStartDateIso: string;
  newEndDateIso: string;
  newMonthlyRentVnd: number;
  newDepositVnd: number;
  extraAgreement: string;
}

export interface HandoverContractInput {
  contractId: string;
  electricNewReading: number;
  waterNewReading: number;
  electricPhotoUrl: string;
  waterPhotoUrl: string;
  checklist: HandoverChecklistItem[];
  tenantConfirmed: boolean;
}

export interface SettleDepositInput {
  contractId: string;
  releaseStatus: RoomReleaseStatus;
  bothPartiesAgreed: boolean;
  receiptTransactionCode: string;
}

export interface UnilateralTerminateInput {
  contractId: string;
  inspectionPdfName: string;
  roomConditionPhotos: string[];
  landlordDeclared: boolean;
}

export interface ContractFilterInput {
  activeTab: LandlordContractTab;
  searchQuery: string;
  durationFilter: ContractDurationFilter;
  floorFilter: string;
}
