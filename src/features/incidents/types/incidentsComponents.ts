import type {
  IncidentFilterStatus,
  IncidentListItem,
  IncidentStatusCounts,
  IncidentStatusTabOption,
} from './incidents.types';

export interface IncidentsFeatureProps {
  onReportIncident?: () => void;
  onViewIncidentDetail?: (incident: IncidentListItem) => void;
  onInspectIncident?: (incident: IncidentListItem) => void;
}

export interface IncidentsBreadcrumbHeaderProps {
  onReportIncident: () => void;
}

export interface IncidentPendingBannerProps {
  incident: IncidentListItem;
  onInspectIncident: (incident: IncidentListItem) => void;
  onViewDetail: (incident: IncidentListItem) => void;
}

export interface IncidentsFilterBarProps {
  searchQuery: string;
  statusFilter: IncidentFilterStatus;
  statusTabs: readonly IncidentStatusTabOption[];
  statusCounts: IncidentStatusCounts;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: IncidentFilterStatus) => void;
  onResetFilters: () => void;
}

export interface IncidentCardProps {
  incident: IncidentListItem;
  onViewDetail: (incident: IncidentListItem) => void;
  onInspectIncident: (incident: IncidentListItem) => void;
}

export interface IncidentsEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onReportIncident: () => void;
}

export interface IncidentsPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}
