export type InvoiceDetailStatus =
  | 'OVERDUE'
  | 'PARTIALLY_PAID'
  | 'ISSUED'
  | 'PAID'
  | 'CANCELLED';

export type InvoiceDetailType = 'MONTHLY' | 'ADJUSTMENT' | 'LIQUIDATION';

export type InvoiceDetailViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export type InvoiceLineItemType =
  | 'RENT'
  | 'ELECTRICITY'
  | 'WATER'
  | 'WATER_ESTIMATED'
  | 'SERVICE_FEE'
  | 'REPAIR'
  | 'ADJUSTMENT'
  | 'LATE_FEE';

export type PaymentProofStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export type WaterViolationLevel = 0 | 1 | 2 | 3;

export interface InvoiceDetailStatusMeta {
  label: string;
  pillClassName: string;
  dotClassName: string;
  remainingTextClass: string;
  summaryStatusClass: string;
}

export interface PaymentProofStatusMeta {
  label: string;
  pillClassName: string;
  dotClassName: string;
  subLabel: string;
}

export interface WaterViolationLevelMeta {
  badgeLabel: string;
  badgeClassName: string;
}

export interface InvoiceLineItem {
  id: string;
  itemType: InvoiceLineItemType;
  title: string;
  calculationText: string;
  meterRangeText?: string;
  warningBadgeText?: string;
  reason?: string;
  amount: number;
}

export interface ElectricityMeterComparison {
  badgeLabel: string;
  previousValue: number;
  currentValue: number;
  consumption: number;
  unitPrice: number;
  totalAmount: number;
}

export interface WaterMeterComparison {
  isEstimated: boolean;
  badgeLabel: string;
  previousValue: number;
  currentValue: number | null;
  billedVolume: number;
  unitPrice: number;
  totalAmount: number;
  submissionDeadline?: string;
}

export interface InvoicePaymentProofItem {
  id: string;
  installmentLabel: string;
  amountReported: number;
  confirmedAmount: number | null;
  status: PaymentProofStatus;
  submittedAt: string;
  reviewedAt: string | null;
  note: string | null;
  rejectionReason: string | null;
}

export interface InvoicePaymentActionState {
  canPay: boolean;
  buttonLabel: string;
  disabledReason: string | null;
}

export interface InvoiceDetail {
  id: string;
  invoiceCode: string;
  invoiceType: InvoiceDetailType;
  adjustsInvoiceCode?: string;
  billingMonth: string; // 'YYYY-MM'
  contractId: string;
  contractCode: string;
  primaryTenantName: string;
  roomId: string;
  roomTitle: string;
  viewerRole: InvoiceDetailViewerRole;
  status: InvoiceDetailStatus;
  issuedDate: string; // 'DD/MM/YYYY'
  dueDate: string; // 'DD/MM/YYYY'
  completedDate: string | null;
  overdueDays: number;
  overdueReferenceDate: string | null;
  totalAmount: number;
  lateFee: number;
  paidAmount: number;
  remainingAmount: number;
  isWaterEstimated: boolean;
  waterViolationStreak: number;
  items: InvoiceLineItem[];
  electricityMeter: ElectricityMeterComparison | null;
  waterMeter: WaterMeterComparison | null;
  paymentProofs: InvoicePaymentProofItem[];
}
