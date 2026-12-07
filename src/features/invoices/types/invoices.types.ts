export type InvoiceStatus = 'OVERDUE' | 'PARTIALLY_PAID' | 'ISSUED' | 'PAID';

export type InvoiceFilterStatus = 'ALL' | InvoiceStatus;

export type InvoiceType = 'MONTHLY' | 'ADJUSTMENT' | 'LIQUIDATION';

export type InvoiceViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export interface InvoiceFilterOption<T extends string = string> {
  value: T;
  label: string;
}

export interface InvoiceContractFilterOption {
  contractId: string;
  contractCode: string;
  roomId: string;
  roomLabel: string;
}

export interface InvoiceListItem {
  id: string;
  invoiceCode: string;
  invoiceType: InvoiceType;
  billingMonth: string; // 'YYYY-MM'
  contractId: string;
  contractCode: string;
  roomId: string;
  roomTitle: string;
  roomShortLabel?: string;
  viewerRole: InvoiceViewerRole;
  status: InvoiceStatus;
  totalAmount: number;
  lateFee: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string; // 'DD/MM/YYYY'
  overdueDays: number;
  daysUntilDue: number;
  confirmedInstallments: number;
  lastConfirmedDate: string | null;
  completedDate: string | null;
}

export interface InvoiceListQueryParams {
  page?: number;
  limit?: number;
  contractId?: string;
  billingMonth?: string;
  status?: InvoiceFilterStatus;
  search?: string;
}

export interface InvoiceListResponse {
  items: InvoiceListItem[];
  page: number;
  limit: number;
  total: number;
  availableContracts?: InvoiceContractFilterOption[];
  availableBillingMonths?: string[];
}

export interface InvoiceStatusVisualMeta {
  label: string;
  leftBorderClass: string;
  pillClassName: string;
  remainingAmountClass: string;
  timelineIconSrc: string;
  badgeIconSrc: string;
}

export type InvoicePaginationEntry =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: string };
