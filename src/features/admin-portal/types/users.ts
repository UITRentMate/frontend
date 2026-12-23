import type {
  AdminKycBusinessLicenseDocument,
  AdminKycIdCardDocument,
  AdminKycOwnershipDocument,
} from './models';

export type AdminUserRole = 'tenant' | 'landlord';

export type AdminUserRoleFilter = 'all' | AdminUserRole;

export type AdminUserAccountStatus =
  | 'active'
  | 'temp_locked_review'
  | 'temp_locked_7d'
  | 'permanently_locked';

export type AdminUserStatusFilter =
  | 'all'
  | 'active'
  | 'temp_locked'
  | 'permanently_locked'
  | 'reported';

export type AdminUserDocumentTab = 'id-card' | 'ownership' | 'business-license';

export type AdminUserActionMode = 'warn' | 'lock' | 'unlock';

export type AdminUserLockType =
  | 'temp_locked_7d'
  | 'temp_locked_review'
  | 'permanently_locked';

export type AdminUserReportTone = 'danger' | 'warning' | 'neutral';

export type AdminUserActivityActorTone = 'auto' | 'admin' | 'tenant' | 'payment';

export type AdminUserActivityDotTone = 'danger' | 'warning' | 'success' | 'info';

export interface AdminUserReportItem {
  id: string;
  code: string;
  direction: 'received' | 'sent';
  title: string;
  counterpartyLabel: string;
  submittedAtLabel: string;
  statusLabel: string;
  tone: AdminUserReportTone;
  actionLabel: string;
  summary: string;
  evidenceItems: string[];
  resolutionNote?: string;
}

export interface AdminUserActivityItem {
  id: string;
  timeLabel: string;
  actorLabel: string;
  actorTone: AdminUserActivityActorTone;
  dotTone: AdminUserActivityDotTone;
  actionText: string;
  highlightText?: string;
  detailText?: string;
}

export interface AdminUserMetricCard {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  tone: 'neutral' | 'warning' | 'success';
}

export interface AdminUserLandlordLegalSummary {
  approvedAtLabel: string;
  summaryText: string;
  idCardCount: number;
  ownershipCount: number;
  licenseCount: number;
  propertyRoomCount: number;
  linkedKycId?: string;
  idCard: AdminKycIdCardDocument;
  ownershipCert: AdminKycOwnershipDocument;
  businessLicense?: AdminKycBusinessLicenseDocument;
}

export interface AdminUserTenantProfileSummary {
  university: string;
  faculty: string;
  roommateStatus: string;
  residenceDeclared: boolean;
  isContractOwner: boolean;
  activeComplaintNote?: string;
  roommatePreferences: string[];
  budgetLabel: string;
  preferredArea: string;
}

export interface AdminUserRecord {
  id: string;
  accountCode: string;
  fullName: string;
  email: string;
  phone: string;
  role: AdminUserRole;
  status: AdminUserAccountStatus;
  registeredAtLabel: string;
  lastLoginLabel: string;
  dateOfBirth: string;
  gender: string;
  nationalId: string;
  isIdentityVerified: boolean;
  permanentAddress: string;
  reportCount: number;
  isReported: boolean;
  lockReason?: string;
  warningCount: number;
  metrics: AdminUserMetricCard[];
  reports: AdminUserReportItem[];
  activities: AdminUserActivityItem[];
  landlordLegal?: AdminUserLandlordLegalSummary;
  tenantProfile?: AdminUserTenantProfileSummary;
}

export interface AdminUserSummaryStats {
  totalUsers: number;
  reportedUsers: number;
  tenantUsers: number;
  landlordUsers: number;
  activeUsers: number;
  activePercent: number;
  lockedUsers: number;
  lockedPercent: number;
  tempLockedUsers: number;
  permanentlyLockedUsers: number;
}

export interface AdminUserActionInput {
  userId: string;
  mode: AdminUserActionMode;
  lockType?: AdminUserLockType;
  reason: string;
}

export interface AdminUsersViewProps {
  users: AdminUserRecord[];
  paginatedUsers: AdminUserRecord[];
  stats: AdminUserSummaryStats;
  roleFilter: AdminUserRoleFilter;
  statusFilter: AdminUserStatusFilter;
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isRefreshing: boolean;
  onChangeRole: (role: AdminUserRoleFilter) => void;
  onChangeStatus: (status: AdminUserStatusFilter) => void;
  onChangeSearch: (value: string) => void;
  onResetFilters: () => void;
  onChangePage: (page: number) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  onSelectUser: (userId: string) => void;
  onOpenAction: (user: AdminUserRecord, mode: AdminUserActionMode) => void;
}

export interface AdminUserDetailViewProps {
  user: AdminUserRecord;
  isRefreshing: boolean;
  onBackToList: () => void;
  onRefresh: () => void;
  onOpenAction: (mode: AdminUserActionMode) => void;
  onViewDocuments: () => void;
  onOpenReport: (report: AdminUserReportItem) => void;
  onOpenRoommateProfile: () => void;
}

export interface AdminUserDocumentsViewProps {
  user: AdminUserRecord;
  activeTab: AdminUserDocumentTab;
  onChangeTab: (tab: AdminUserDocumentTab) => void;
  onBackToDetail: () => void;
}

export interface AdminUserActionModalProps {
  isOpen: boolean;
  user: AdminUserRecord | null;
  mode: AdminUserActionMode;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (input: AdminUserActionInput) => Promise<boolean>;
}

export interface AdminUserReportModalProps {
  report: AdminUserReportItem | null;
  onClose: () => void;
}

export interface AdminUserRoommateModalProps {
  isOpen: boolean;
  user: AdminUserRecord;
  onClose: () => void;
}
