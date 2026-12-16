export type IncidentStatus = 'NEW' | 'IN_PROGRESS' | 'PENDING_INSPECTION' | 'CLOSED';

export type IncidentFilterStatus = 'ALL' | IncidentStatus;

export type IncidentViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export interface IncidentListItem {
  id: string;
  incidentCode: string;
  title: string;
  description: string;
  categoryLabel?: string;
  roomId: string;
  roomTitle: string;
  roomShortLabel: string;
  contractCode: string;
  viewerRole: IncidentViewerRole;
  status: IncidentStatus;
  reportedAt: string; // 'DD/MM/YYYY HH:mm'
  updatedAt?: string; // 'DD/MM/YYYY HH:mm'
  inspectionDeadline?: string | null; // 'DD/MM/YYYY'
  hoursOpen?: number;
}

export type IncidentStatusCounts = Record<IncidentFilterStatus, number>;

export interface IncidentListQueryParams {
  page?: number;
  limit?: number;
  status?: IncidentFilterStatus;
  search?: string;
}

export interface IncidentListResponse {
  items: IncidentListItem[];
  page: number;
  limit: number;
  total: number;
  statusCounts?: IncidentStatusCounts;
  priorityPendingInspection?: IncidentListItem | null;
}

export interface EnrichedIncidentListResponse extends IncidentListResponse {
  statusCounts: IncidentStatusCounts;
  priorityPendingInspection: IncidentListItem | null;
}

export interface IncidentStatusVisualMeta {
  label: string;
  pillClassName: string;
  cardBorderClassName: string;
}

export interface IncidentStatusTabOption {
  value: IncidentFilterStatus;
  label: string;
}

export type IncidentPaginationEntry =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: string };
