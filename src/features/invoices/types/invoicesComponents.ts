import type {
  InvoiceFilterOption,
  InvoiceFilterStatus,
  InvoiceListItem,
} from './invoices.types';

export interface InvoicesBreadcrumbHeaderProps {
  onOpenPaymentHistory: () => void;
}

export interface InvoiceFilterDropdownProps<T extends string = string> {
  id: string;
  ariaLabelPrefix: string;
  selectedValue: T;
  options: readonly InvoiceFilterOption<T>[];
  onSelect: (nextValue: T) => void;
  className?: string;
}

export interface InvoicesFilterBarProps {
  searchQuery: string;
  contractFilter: string;
  billingMonthFilter: string;
  statusFilter: InvoiceFilterStatus;
  contractOptions: readonly InvoiceFilterOption[];
  billingMonthOptions: readonly InvoiceFilterOption[];
  statusOptions: readonly InvoiceFilterOption<InvoiceFilterStatus>[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onContractChange: (contractId: string) => void;
  onBillingMonthChange: (billingMonth: string) => void;
  onStatusChange: (status: InvoiceFilterStatus) => void;
  onResetFilters: () => void;
}

export interface InvoiceCardProps {
  invoice: InvoiceListItem;
  onViewDetail: (invoice: InvoiceListItem) => void;
  onPayInvoice: (invoice: InvoiceListItem) => void;
}

export interface InvoicesEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export interface InvoicesPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}
