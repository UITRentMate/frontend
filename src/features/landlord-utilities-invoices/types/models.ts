export type UtilitiesWorkspaceView =
  | 'dashboard'
  | 'batch-issue'
  | 'detail'
  | 'meter-readings';

export type InvoicePaymentStatus =
  | 'pending_approval'
  | 'unpaid'
  | 'partial'
  | 'paid'
  | 'overdue';

export type InvoiceTabFilter = 'all' | 'pending_approval' | 'unpaid' | 'paid' | 'overdue';

export type WaterBillingMode = 'fixed_per_person' | 'metered';

export type MeterReadingGuardStatus =
  | 'valid'
  | 'spike_warning'
  | 'invalid_guard'
  | 'pending_entry';

export type MeterFloorTab = 'all' | '1' | '2' | '3';

export interface RoomMeterReadingRow {
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  contractCode: string;
  tenantName: string;
  tenantPhone: string;
  occupantsCount: number;
  monthlyRentVnd: number;
  fixedServiceVnd: number;
  electricRateVnd: number;
  electricOld: number;
  electricNew: number | null;
  electricAvgConsumptionKwh: number;
  waterMode: WaterBillingMode;
  waterPerPersonVnd: number;
  waterRateVnd: number;
  waterOld: number | null;
  waterNew: number | null;
  ocrScanned: boolean;
  meterPhotoUrl: string;
  waterPhotoUrl?: string;
  isLocked: boolean;
}

export interface InvoiceLineItem {
  id: string;
  kind:
    | 'rent'
    | 'electric'
    | 'water'
    | 'service'
    | 'penalty'
    | 'prior_debt'
    | 'surcharge'
    | 'discount';
  title: string;
  subtitle: string;
  basisLabel: string;
  unitPriceLabel: string;
  amountVnd: number;
  ocrVerified?: boolean;
  photoUrl?: string;
}

export interface TransferReceiptProof {
  bankName: string;
  senderBankShort: string;
  recipientName: string;
  recipientBank: string;
  transferContent: string;
  transactionCode: string;
  amountVnd: number;
  submittedAtLabel: string;
  matchedExact: boolean;
}

export interface BatchInvoiceDraftItem {
  id: string;
  draftCode: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  contractCode: string;
  tenantName: string;
  tenantPhone: string;
  tenantSubLabel: string;
  rentVnd: number;
  serviceVnd: number;
  electricUsedKwh: number;
  electricCostVnd: number;
  waterUsedM3?: number;
  waterCostVnd: number;
  priorDebtAndSurchargeVnd: number;
  surchargeReason?: string;
  totalAmountVnd: number;
  controlStatus: 'eligible' | 'carryover';
}

export interface LandlordPeriodicInvoice {
  id: string;
  invoiceCode: string;
  billingPeriod: string;
  billingCycleLabel: string;
  dueDateLabel: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  contractCode: string;
  tenantName: string;
  tenantPhone: string;
  occupantsSummary: string;
  electricOld: number;
  electricNew: number;
  electricUsedKwh: number;
  electricCostVnd: number;
  electricRateVnd: number;
  electricMeterPhotoUrl: string;
  waterMode: WaterBillingMode;
  waterOccupants: number;
  waterOld?: number;
  waterNew?: number;
  waterUsedM3?: number;
  waterCostVnd: number;
  rentAmountVnd: number;
  fixedServiceVnd: number;
  priorDebtVnd: number;
  surchargeVnd: number;
  latePenaltyVnd: number;
  discountVnd: number;
  totalAmountVnd: number;
  paidAmountVnd: number;
  status: InvoicePaymentStatus;
  summaryDetailsLines: string[];
  lineItems: InvoiceLineItem[];
  transferProof?: TransferReceiptProof;
  reminderCount: number;
}

export interface LandlordUtilitiesSummary {
  totalRoomsCount: number;
  occupiedRoomsCount: number;
  metersFinalizedCount: number;
  totalInvoiceAmountVnd: number;
  pendingApprovalCount: number;
  overdueCount: number;
  batchRentAndServiceTotalVnd: number;
  batchUtilitiesTotalVnd: number;
  batchSurchargeAndDebtTotalVnd: number;
}

export interface LandlordUtilitiesInvoicesOverview {
  propertyName: string;
  activeBillingPeriod: string;
  billingCycleLabel: string;
  dueDateLabel: string;
  landlordBankAccount: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
  metersFinalized: boolean;
  summary: LandlordUtilitiesSummary;
  meterReadings: RoomMeterReadingRow[];
  batchQueue: BatchInvoiceDraftItem[];
  invoices: LandlordPeriodicInvoice[];
}

export interface InvoiceFilterInput {
  activeTab: InvoiceTabFilter;
  periodFilter: string;
  floorFilter: string;
  searchQuery: string;
}

export type UtilitiesMutationAction =
  | 'save-meters'
  | 'finalize-meters'
  | 'issue-batch'
  | 'add-surcharge'
  | 'approve-payment'
  | 'batch-approve'
  | 'reject-payment'
  | 'record-partial'
  | 'send-reminder';

export interface SaveMeterReadingsInput {
  readings: RoomMeterReadingRow[];
}

export interface AddSurchargeInput {
  roomCode: string;
  title: string;
  amountVnd: number;
  isDiscount?: boolean;
}

export interface IssueBatchInvoicesInput {
  roomCodes: string[];
  asDraft?: boolean;
}

export interface RejectTransferInput {
  invoiceId: string;
  reason: string;
}

export interface RecordPartialPaymentInput {
  invoiceId: string;
  amountVnd: number;
  note: string;
}
