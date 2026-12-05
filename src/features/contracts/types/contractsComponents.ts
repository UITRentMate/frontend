import type {
  ContractFilterStatus,
  ContractListItem,
  ContractStatusFilterOption,
} from './contracts.types';

export interface ContractsFilterBarProps {
  searchQuery: string;
  statusFilter: ContractFilterStatus;
  statusOptions: ContractStatusFilterOption[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: ContractFilterStatus) => void;
  onResetFilters: () => void;
}

export interface ContractStatusDropdownProps {
  statusFilter: ContractFilterStatus;
  statusOptions: ContractStatusFilterOption[];
  onStatusChange: (status: ContractFilterStatus) => void;
}

export interface ContractCardProps {
  contract: ContractListItem;
  onSelectContract: (contract: ContractListItem) => void;
}

export interface ContractsPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export interface ContractsEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
