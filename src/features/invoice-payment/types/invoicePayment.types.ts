export type InvoicePaymentStatus =
  | 'OVERDUE'
  | 'PARTIALLY_PAID'
  | 'ISSUED'
  | 'PAID'
  | 'CANCELLED';

export type InvoicePaymentViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export type InvoicePaymentCopyField =
  | 'ACCOUNT_NUMBER'
  | 'TRANSFER_AMOUNT'
  | 'TRANSFER_CONTENT';

export type InvoicePaymentAccessState =
  | 'PAYABLE'
  | 'CO_RESIDENT_RESTRICTION'
  | 'ALREADY_PAID'
  | 'CANCELLED'
  | 'PENDING_FULL_CONFIRMATION';

export interface InvoicePaymentStatusBadgeMeta {
  label: string;
  pillClassName: string;
}

export interface LandlordBankAccount {
  bankName: string;
  bankShortName: string;
  napasLabel: string;
  accountHolder: string;
  accountNumber: string;
  qrImageUrl: string | null;
}

export interface LandlordZaloContact {
  name: string;
  zaloPhone: string | null;
  zaloUrl?: string | null;
}

export interface InvoicePaymentSummaryItem {
  id: string;
  label: string;
  amount: number;
}

export interface InvoicePaymentDetail {
  id: string;
  invoiceCode: string;
  billingMonth: string; // 'YYYY-MM'
  contractId: string;
  contractCode: string;
  roomId: string;
  roomCode: string;
  roomTitle: string;
  primaryTenantName: string;
  viewerRole: InvoicePaymentViewerRole;
  status: InvoicePaymentStatus;
  dueDate: string; // 'DD/MM/YYYY'
  completedDate: string | null;
  overdueDays: number;
  totalAmount: number;
  lateFee: number;
  paidAmount: number;
  remainingAmount: number;
  pendingProofAmount: number;
  bankAccount: LandlordBankAccount;
  landlord: LandlordZaloContact;
  summaryItems: InvoicePaymentSummaryItem[];
}
