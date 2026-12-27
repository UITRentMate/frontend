export type DebtRiskStatus = 'bad_debt' | 'overdue' | 'partial' | 'settled' | 'liquidated';

export type DebtTabFilter = 'all' | 'overdue_light' | 'bad_debt' | 'partial';

export type DebtSortOption = 'debt_desc' | 'overdue_desc' | 'room_asc';

export type DebtWorkspaceView =
  | 'dashboard'
  | 'installment-history'
  | 'collect-payment'
  | 'bad-debt-liquidation';

export type PaymentMethodType = 'bank_transfer' | 'cash';

export interface DebtInvoiceBreakdownItem {
  id: string;
  title: string;
  subtitle?: string;
  amountVnd: number;
  isAddition?: boolean;
}

export interface InstallmentPlanStep {
  stepNumber: number;
  title: string;
  dueDateLabel: string;
  paidAtLabel?: string;
  methodLabel: string;
  amountVnd: number;
  status: 'paid' | 'pending' | 'overdue';
  receiptId?: string;
}

export interface DebtPaymentReceipt {
  id: string;
  receiptCode: string;
  stepNumber: number;
  amountVnd: number;
  method: PaymentMethodType;
  methodLabel: string;
  bankTransactionRef?: string;
  paidAtLabel: string;
  payerLabel: string;
  description: string;
  remainingAfterVnd: number;
  penaltyNote?: string;
  approvedByName: string;
  billImageUrl?: string;
}

export interface DebtReminderLog {
  id: string;
  sentAtLabel: string;
  channel: 'SMS' | 'Zalo' | 'App';
  note: string;
}

export interface BadDebtEvidenceItem {
  id: string;
  fileName: string;
  caption: string;
  capturedAtLabel: string;
  imageUrl: string;
  verified: boolean;
}

export interface BadDebtLiquidationCase {
  lookupCode: string;
  legalBasis: string;
  contractTermLabel: string;
  tenantIdNumberMasked: string;
  depositHeldVnd: number;
  cleaningFeeVnd: number;
  inspectionPdfName: string;
  inspectionPdfMeta: string;
  evidencePhotos: BadDebtEvidenceItem[];
  isExecuted: boolean;
  executedAtLabel?: string;
}

export interface DebtLedgerRecord {
  id: string;
  invoiceCode: string;
  billingPeriod: string;
  billingPeriodLabel: string;
  dueDateLabel: string;
  contractCode: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  propertyName: string;
  tenantName: string;
  tenantPhone: string;
  occupantsLabel: string;
  noteSummary: string;
  originalInvoiceTotalVnd: number;
  principalRemainingVnd: number;
  paidAmountVnd: number;
  overdueDays: number;
  dailyPenaltyRateVnd: number;
  latePenaltyVnd: number;
  penaltyWaivedVnd: number;
  totalDueVnd: number;
  status: DebtRiskStatus;
  breakdownItems: DebtInvoiceBreakdownItem[];
  installmentSteps: InstallmentPlanStep[];
  receipts: DebtPaymentReceipt[];
  reminderLogs: DebtReminderLog[];
  liquidationCase?: BadDebtLiquidationCase;
}

export interface DebtLedgerSummary {
  totalOutstandingVnd: number;
  totalPrincipalRemainingVnd: number;
  totalLatePenaltyVnd: number;
  overdueLightCount: number;
  badDebtCount: number;
  partialCount: number;
  settledCount: number;
  liquidatedCount: number;
  occupiedRoomsCount: number;
  delayedRoomsCount: number;
}

export interface LandlordDebtLedgerOverview {
  propertyName: string;
  billingPeriod: string;
  lastSyncedLabel: string;
  summary: DebtLedgerSummary;
  records: DebtLedgerRecord[];
}

export interface SendDebtReminderInput {
  recordId: string;
  channel: 'SMS' | 'Zalo' | 'App';
  message?: string;
}

export interface BatchDebtReminderInput {
  recordIds: string[];
}

export interface WaivePenaltyInput {
  recordId: string;
  waiveAmountVnd: number;
  reason: string;
}

export interface RecordDebtPaymentInput {
  recordId: string;
  amountVnd: number;
  method: PaymentMethodType;
  paidDate: string;
  note: string;
  billImageUrl?: string;
  printAfterSave?: boolean;
}

export interface LiquidateBadDebtInput {
  recordId: string;
  confirmedNotice: boolean;
  confirmedLiability: boolean;
  cleaningFeeVnd?: number;
}

export interface UpdateLiquidationEvidenceInput {
  recordId: string;
  evidenceId: string;
  fileName: string;
  imageUrl: string;
}

export type DebtMutationAction =
  | 'remind'
  | 'batch-remind'
  | 'waive-penalty'
  | 'record-payment'
  | 'liquidate'
  | 'send-receipt'
  | 'upload-evidence';
