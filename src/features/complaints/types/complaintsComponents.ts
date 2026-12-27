import type {
  ComplaintFilterStatus,
  ComplaintListItem,
  ComplaintStatusFilterOption,
} from './complaints.types';

export interface ComplaintsFeatureProps {
  onViewComplaintDetail?: (complaint: ComplaintListItem) => void;
  onNavigateToIncident?: (incidentCode: string) => void;
}

export interface ComplaintsInfoNoticeBannerProps {
  activeComplaint: ComplaintListItem | null;
  onNavigateToIncidents: () => void;
  onViewComplaint?: (complaint: ComplaintListItem) => void;
}

export interface ComplaintStatusDropdownProps {
  statusFilter: ComplaintFilterStatus;
  statusOptions: readonly ComplaintStatusFilterOption[];
  onStatusChange: (status: ComplaintFilterStatus) => void;
}

export interface ComplaintsFilterBarProps {
  searchQuery: string;
  statusFilter: ComplaintFilterStatus;
  statusOptions: readonly ComplaintStatusFilterOption[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: ComplaintFilterStatus) => void;
  onResetFilters: () => void;
}

export interface ComplaintCardProps {
  complaint: ComplaintListItem;
  onViewDetail: (complaint: ComplaintListItem) => void;
  onNavigateToIncident: (incidentCode: string) => void;
}

export interface ComplaintsEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export interface ComplaintsPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}
