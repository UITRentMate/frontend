import type {
  PaymentHistoryFilterOption,
  PaymentHistoryFilterStatus,
  PaymentHistoryRecord,
  PaymentHistorySummary,
} from './paymentHistory.types';

export interface PaymentHistorySummaryCardsProps {
  summary: PaymentHistorySummary;
}

export interface PaymentHistoryFilterBarProps {
  searchQuery: string;
  periodFilter: string;
  statusFilter: PaymentHistoryFilterStatus;
  periodOptions: readonly PaymentHistoryFilterOption[];
  statusOptions: readonly PaymentHistoryFilterOption<PaymentHistoryFilterStatus>[];
  hasActiveFilters: boolean;
  onSearchChange: (nextSearch: string) => void;
  onPeriodChange: (nextPeriod: string) => void;
  onStatusChange: (nextStatus: PaymentHistoryFilterStatus) => void;
  onResetFilters: () => void;
}

export interface PaymentHistoryTableProps {
  records: readonly PaymentHistoryRecord[];
  totalFiltered: number;
  page: number;
  limit: number;
  isRefreshing: boolean;
  onPageChange: (nextPage: number) => void;
}

export interface PaymentHistoryEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
