export type AdminComplaintStatus =
  | 'pending'
  | 'in_review'
  | 'resolved'
  | 'rejected';

export type AdminComplaintPriority = 'high' | 'medium' | 'low';

export type AdminComplaintTargetType = 'landlord' | 'listing' | 'tenant';

export type AdminComplaintDecision = 'resolve' | 'reject';

export type AdminComplaintSanctionId =
  | 'temp_lock_account'
  | 'perm_lock_account'
  | 'hide_listing'
  | 'revoke_landlord';

export interface AdminComplaintParty {
  actorId?: string;
  userId?: string;
  roleLabel: string;
  fullName: string;
  code: string;
  subtitle: string;
  phone: string;
  email: string;
  addressOrCampus: string;
  historyNote: string;
  verifiedLabel: string;
  isPositiveBadge: boolean;
}

export interface AdminComplaintEvidence {
  id: string;
  kind: 'image' | 'pdf' | 'chat';
  fileName: string;
  metaLabel: string;
  tagLabel?: string;
  url?: string;
  excerpt?: string;
}

export interface AdminComplaintContractRef {
  contractCode: string;
  roomLabel: string;
  termLabel: string;
  depositLabel: string;
  paymentStatusLabel: string;
  clauseTitle: string;
  clauseQuote: string;
  transactions: Array<{
    id: string;
    label: string;
    statusLabel: string;
    tone: 'success' | 'danger' | 'warning';
  }>;
}

export interface AdminComplaintTimelineItem {
  id: string;
  timeLabel: string;
  actorName: string;
  summary: string;
}

export interface AdminComplaintResolution {
  decision: AdminComplaintDecision;
  sanctions: AdminComplaintSanctionId[];
  conclusionNote: string;
  decidedBy?: string;
  decidedAtLabel?: string;
  isDraft: boolean;
}

export interface AdminComplaintRecord {
  id: string;
  code: string;
  contextLabel: string;
  reasonCategory: string;
  reasonTone: 'warning' | 'danger' | 'neutral';
  targetType: AdminComplaintTargetType;
  targetName: string;
  targetMeta: string;
  targetListingId?: string;
  priority: AdminComplaintPriority;
  submittedDateLabel: string;
  submittedTimeLabel: string;
  submittedAgoLabel: string;
  status: AdminComplaintStatus;
  complainantSummary: string;
  complainant: AdminComplaintParty;
  respondent: AdminComplaintParty;
  evidences: AdminComplaintEvidence[];
  contractRef?: AdminComplaintContractRef;
  timeline: AdminComplaintTimelineItem[];
  resolution?: AdminComplaintResolution;
}

export interface AdminComplaintSummaryStats {
  total: number;
  pending: number;
  urgentPending: number;
  inReview: number;
  resolved: number;
  resolvedPercent: number;
  rejected: number;
}

export interface AdminComplaintFilterState {
  search: string;
  status: 'all' | AdminComplaintStatus;
  targetType: 'all' | AdminComplaintTargetType;
  reason: string;
}

export interface AdminComplaintActionInput {
  complaintId: string;
  decision: AdminComplaintDecision;
  sanctions: AdminComplaintSanctionId[];
  conclusionNote: string;
  isDraft: boolean;
}

export interface AdminComplaintsViewProps {
  complaints: AdminComplaintRecord[];
  paginatedComplaints: AdminComplaintRecord[];
  stats: AdminComplaintSummaryStats;
  reasonOptions: string[];
  filters: AdminComplaintFilterState;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isRefreshing: boolean;
  onChangeFilters: (patch: Partial<AdminComplaintFilterState>) => void;
  onResetFilters: () => void;
  onChangePage: (page: number) => void;
  onChangePageSize: (size: number) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  onSelectComplaint: (complaintId: string) => void;
}

export interface AdminComplaintDetailViewProps {
  complaint: AdminComplaintRecord;
  isRefreshing: boolean;
  isMutating: boolean;
  onBackToList: () => void;
  onRefresh: () => void;
  onOpenAuditLogs: (targetCode: string) => void;
  onViewActorProfile: (actorId: string) => void;
  onSubmitResolution: (input: AdminComplaintActionInput) => Promise<boolean>;
}
