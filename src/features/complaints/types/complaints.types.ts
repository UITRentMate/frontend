export type ComplaintStatus = 'PENDING_RECEPTION' | 'VERIFYING' | 'RESOLVED';

export type ComplaintFilterStatus = 'ALL' | ComplaintStatus;

export type ComplaintViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export interface ComplaintListItem {
  id: string;
  complaintCode: string;
  linkedIncidentId?: string;
  linkedIncidentCode: string;
  title: string;
  description?: string;
  roomId: string;
  roomTitle: string;
  roomShortLabel: string;
  contractCode?: string;
  viewerRole: ComplaintViewerRole;
  status: ComplaintStatus;
  submittedAt: string; // 'DD/MM/YYYY'
  updatedAt?: string;
  receiverLabel?: string;
}

export interface ComplaintListQueryParams {
  page?: number;
  limit?: number;
  status?: ComplaintFilterStatus;
  search?: string;
}

export interface ComplaintListResponse {
  items: ComplaintListItem[];
  page: number;
  limit: number;
  total: number;
  activeHighlightComplaint?: ComplaintListItem | null;
}

export interface EnrichedComplaintListResponse extends ComplaintListResponse {
  activeHighlightComplaint: ComplaintListItem | null;
}

export interface ComplaintStatusFilterOption {
  value: ComplaintFilterStatus;
  label: string;
}

export interface ComplaintStatusVisualMeta {
  label: string;
  pillClassName: string;
  dotClassName: string;
  iconBoxClassName: string;
}

export type ComplaintPaginationEntry =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: string };
