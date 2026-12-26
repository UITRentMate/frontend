export type PaymentProofStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export type DebtInvoiceFilterStatus = 'ISSUED' | 'PARTIALLY_PAID' | 'OVERDUE';

export type DebtInvoiceStatus =
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'OVERDUE'
  | 'PAID'
  | 'CANCELLED';

export interface InvoicePaymentProofDTO {
  id: string;
  invoiceId: string;
  submittedById: string;
  amountReported: number;
  confirmedAmount: number | null;
  proofUrl: string;
  status: PaymentProofStatus;
  confirmedById: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

export interface SubmitPaymentProofPayload {
  amountReported: string;
  proof: File;
}

export interface ListPaymentProofsResponse {
  items: InvoicePaymentProofDTO[];
}

export interface ConfirmPaymentProofPayload {
  confirmedAmount?: number;
}

export interface ConfirmPaymentProofResponse {
  proof: InvoicePaymentProofDTO;
  invoice: {
    id: string;
    status: 'PARTIALLY_PAID' | 'OVERDUE' | 'PAID';
    paidAmount: number;
    lateFee: number;
    paidAt: string | null;
  };
}

export interface RejectPaymentProofPayload {
  rejectionReason: string;
}

export interface DebtSummaryDTO {
  id: string;
  contractId: string;
  invoiceType: 'MONTHLY' | 'ADJUSTMENT' | 'LIQUIDATION';
  billingMonth: string | null;
  roomCode?: string | null;
  tenantName?: string | null;
  tenantPhone?: string | null;
  status: DebtInvoiceStatus;
  totalAmount: number;
  paidAmount: number;
  lateFee: number;
  remainingAmount: number;
  overdueDays: number;
  isBadDebtEligible: boolean;
  dueAt: string | null;
  issuedAt: string | null;
  paidAt: string | null;
}

export interface FlatPaymentProofItemDTO extends InvoicePaymentProofDTO {
  roomCode: string | null;
  billingMonth: string | null;
  invoiceType: 'MONTHLY' | 'ADJUSTMENT' | 'LIQUIDATION';
  invoiceStatus: 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
}

export interface FlatPaymentProofsQueryParams {
  status?: PaymentProofStatus;
  invoiceId?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedPaymentProofsResponse {
  items: FlatPaymentProofItemDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface RemindDebtResponse {
  sent: true;
  invoiceId: string;
  recipientId: string;
  nextAllowedAt: string;
}

export interface DebtsListQueryParams {
  status?: DebtInvoiceFilterStatus;
  page?: number;
  pageSize?: number;
}

export interface PaginatedDebtsResponse {
  items: DebtSummaryDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
