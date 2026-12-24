export type AdminAuditCategory =
  | 'complaint'
  | 'listing'
  | 'contract'
  | 'account'
  | 'auth';

export type AdminAuditActorRoleLabel =
  | 'Chủ trọ'
  | 'Người thuê'
  | 'Quản trị viên'
  | 'Hệ thống';

export interface AdminAuditLogDetailRecord {
  id: string;
  eventCode: string;
  occurredDateIso: string; // YYYY-MM-DD for accurate range filtering
  dateLabel: string;
  timeLabel: string;
  actorId: string;
  actorName: string;
  actorCode: string;
  actorRole: AdminAuditActorRoleLabel;
  category: AdminAuditCategory;
  actionTitle: string;
  actionDescription: string;
  targetCode: string;
  targetMeta: string;
  targetType: 'complaint' | 'listing' | 'user' | 'contract';
  targetRouteId?: string;
  ipAddress: string;
  deviceLabel: string;
  changes?: Array<{
    fieldLabel: string;
    beforeValue: string;
    afterValue: string;
  }>;
}

export interface AdminAuditActorMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  tone: 'brand' | 'info' | 'warning' | 'success';
}

export interface AdminAuditActorComplaintRef {
  id: string;
  code: string;
  title: string;
  summary: string;
  dateLabel: string;
  statusLabel: string;
  tone: 'warning' | 'danger' | 'neutral';
}

export interface AdminAuditActorProfile {
  actorId: string;
  linkedUserId?: string;
  accountCode: string;
  fullName: string;
  roleLabel: AdminAuditActorRoleLabel;
  tierLabel?: string;
  statusLabel: string;
  statusTone: 'success' | 'warning' | 'danger';
  joinedAtLabel: string;
  lastActiveLabel: string;
  kycStatusLabel: string;
  phone: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  organizationOrCampus: string;
  permanentAddress: string;
  nationalId: string;
  socialLinkLabel?: string;
  disciplineStatusLabel: string;
  disciplineTone: 'success' | 'warning' | 'danger';
  lastInterventionLabel: string;
  warningCount: number;
  warningLimit: number;
  kycVerificationNote: string;
  metrics: AdminAuditActorMetric[];
  relatedComplaints: AdminAuditActorComplaintRef[];
}

export interface AdminAuditFilterState {
  search: string;
  category: 'all' | AdminAuditCategory;
  actorQuery: string;
  targetQuery: string;
  fromDate: string;
  toDate: string;
}

export interface AdminAuditLogsViewProps {
  logs: AdminAuditLogDetailRecord[];
  paginatedLogs: AdminAuditLogDetailRecord[];
  filters: AdminAuditFilterState;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isRefreshing: boolean;
  onChangeFilters: (patch: Partial<AdminAuditFilterState>) => void;
  onResetFilters: () => void;
  onChangePage: (page: number) => void;
  onChangePageSize: (size: number) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  onOpenDetail: (log: AdminAuditLogDetailRecord) => void;
  onViewActor: (actorId: string) => void;
  onOpenTarget: (log: AdminAuditLogDetailRecord) => void;
}

export interface AdminAuditLogDetailModalProps {
  log: AdminAuditLogDetailRecord | null;
  onClose: () => void;
  onViewActor: (actorId: string) => void;
  onOpenTarget: (log: AdminAuditLogDetailRecord) => void;
}

export interface AdminAuditActorDetailViewProps {
  profile: AdminAuditActorProfile;
  activities: AdminAuditLogDetailRecord[];
  isRefreshing: boolean;
  onBackToLogs: () => void;
  onRefresh: () => void;
  onExportProfileCsv: () => void;
  onOpenAuditLogDetail: (log: AdminAuditLogDetailRecord) => void;
  onOpenFullActorLogs: (actorCode: string) => void;
  onOpenComplaint: (complaintId: string) => void;
  onOpenManagedUser: (userId: string) => void;
}
