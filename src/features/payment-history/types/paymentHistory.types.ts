export type PaymentHistoryStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export type PaymentHistoryFilterStatus = 'ALL' | PaymentHistoryStatus;

export interface PaymentHistoryStatusMeta {
  label: string;
  subLabel: string;
  pillClassName: string;
  dotClassName: string;
  subTextClassName: string;
}

export interface PaymentHistoryFilterOption<T extends string = string> {
  value: T;
  label: string;
}

export interface PaymentHistoryRecord {
  id: string;
  invoiceId: string;
  invoiceCode: string;
  billingMonth: string; // 'YYYY-MM'
  roomCode: string;
  contractCode: string;
  submittedDate: string; // 'DD/MM/YYYY'
  submittedTime: string; // 'HH:mm'
  submittedSortKey: string; // 'YYYY-MM-DDTHH:mm'
  reviewedAt: string | null; // 'DD/MM/YYYY HH:mm'
  amountReported: number;
  confirmedAmount: number | null;
  status: PaymentHistoryStatus;
  description: string;
  isExternalTransferNote?: boolean;
  rejectionReason: string | null;
}

export interface PaymentHistorySummary {
  totalRecords: number;
  confirmedAmount: number;
  pendingAmount: number;
}

export interface PaymentHistoryFilterParams {
  search?: string;
  billingMonth?: string;
  status?: PaymentHistoryFilterStatus;
  page?: number;
  limit?: number;
}

export interface PaymentHistoryFilteredResult {
  items: PaymentHistoryRecord[];
  totalFiltered: number;
  page: number;
  limit: number;
}
