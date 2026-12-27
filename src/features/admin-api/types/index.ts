export type DashboardTrendPeriod =
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'LAST_6_MONTHS';

export type DashboardTrendGranularity = 'DAY' | 'MONTH';

export type AdminApiUserRole = 'TENANT' | 'LANDLORD' | 'ADMIN';

export type AdminApiAccountStatus = 'ACTIVE' | 'LOCKED' | 'INACTIVE';

export interface AdminDashboardOverviewParams {
  from?: string;
  to?: string;
  locationKeyword?: string;
}

export interface AdminDashboardTrendsParams {
  period?: DashboardTrendPeriod;
  from?: string;
  to?: string;
  locationKeyword?: string;
}

export interface DashboardFilterScopeDTO {
  locationScopedMetrics: string[];
  globalOnlyMetrics: string[];
}

export interface AdminDashboardOverviewFiltersDTO {
  from: string;
  to: string;
  timezone: 'Asia/Ho_Chi_Minh';
  locationKeyword: string | null;
}

export interface AdminDashboardTrendsFiltersDTO {
  period: DashboardTrendPeriod | null;
  from: string;
  to: string;
  granularity: DashboardTrendGranularity;
  timezone: 'Asia/Ho_Chi_Minh';
  locationKeyword: string | null;
}

export interface DashboardUserMetricsDTO {
  totalUsers: number;
  activeTenants: number;
  approvedLandlords: number;
  lockedUsers: number;
  newUsersInPeriod: number;
}

export interface DashboardPropertyMetricsDTO {
  totalProperties: number;
  totalRooms: number;
  vacantRooms: number;
  heldRooms: number;
  rentedRooms: number;
  maintenanceRooms: number;
  adminLockedRooms: number;
  occupancyRate: number;
}

export interface DashboardWorkflowMetricsDTO {
  pendingLandlordVerifications: number;
  newActiveContracts: number;
  confirmedDepositCount: number;
}

export interface DashboardSafetyMetricsDTO {
  pendingComplaints: number;
  openRepairTickets: number;
  badDebtUsers: number;
}

export interface AdminDashboardOverviewResponse {
  appliedFilters: AdminDashboardOverviewFiltersDTO;
  filterScope: DashboardFilterScopeDTO;
  userMetrics: DashboardUserMetricsDTO;
  propertyMetrics: DashboardPropertyMetricsDTO;
  workflowMetrics: DashboardWorkflowMetricsDTO;
  safetyMetrics: DashboardSafetyMetricsDTO;
  generatedAt: string;
}

export interface TrendCountPointDTO {
  label: string;
  count: number;
}

export interface ComplaintAndRepairTrendPointDTO {
  label: string;
  complaintsCount: number;
  repairTicketsCount: number;
}

export interface OccupancyByAreaItemDTO {
  propertyId: string;
  propertyName: string;
  address: string;
  totalRooms: number;
  rentedRooms: number;
  vacantRooms: number;
  heldRooms: number;
  maintenanceRooms: number;
  adminLockedRooms: number;
  occupancyRate: number;
}

export interface AdminDashboardTrendsResponse {
  appliedFilters: AdminDashboardTrendsFiltersDTO;
  filterScope: DashboardFilterScopeDTO;
  userGrowth: TrendCountPointDTO[];
  contractActivations: TrendCountPointDTO[];
  complaintAndRepairTrends: ComplaintAndRepairTrendPointDTO[];
  totalMatchedProperties: number;
  occupancyByArea: OccupancyByAreaItemDTO[];
  generatedAt: string;
}

export interface AdminOperationsPaginationDTO {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUsersListParams {
  role?: AdminApiUserRole;
  accountStatus?: AdminApiAccountStatus;
  hasBadDebt?: 'true' | 'false';
  keyword?: string;
  page?: number;
  limit?: number;
}

export interface AdminUserSummaryDTO {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  role: AdminApiUserRole;
  accountStatus: AdminApiAccountStatus;
  hasBadDebt: boolean;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: AdminApiUserRole;
  accountStatus: AdminApiAccountStatus;
  avatarUrl?: string | null;
  dateOfBirth?: string | null;
  address?: string | null;
  /** Masked to last 4 chars by backend (e.g. ********1234). */
  idCardNumber?: string | null;
  idCardIssuedDate?: string | null;
  idCardIssuedPlace?: string | null;
  hasBadDebt: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserOverviewStatsDTO {
  propertyCount: number;
  contractCount: number;
  activeContractCount: number;
  complaintsFiledCount: number;
  complaintsAgainstCount: number;
}

export interface ListAdminUsersResponse {
  items: AdminUserSummaryDTO[];
  pagination: AdminOperationsPaginationDTO;
}

export interface AdminUserDetailResponse {
  user: AdminUserDTO;
  stats: AdminUserOverviewStatsDTO;
  latestLandlordApplicationId?: string | null;
}

export interface ReasonRequiredPayload {
  reason: string;
}

export interface ReasonOptionalPayload {
  reason?: string;
}

export interface LockAdminUserResponse {
  user: AdminUserDTO;
  revokedSessionsCount: number;
}

export interface UnlockAdminUserResponse {
  user: AdminUserDTO;
}

export interface WarnAdminUserPayload {
  message: string;
  relatedComplaintId?: string;
}

export interface AdminNotificationDTO {
  id: string;
  recipientId: string;
  title: string;
  eventType: string;
  payload: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
}

export interface WarnAdminUserResponse {
  notification: AdminNotificationDTO;
  userId: string;
  message: string;
  relatedComplaintId: string | null;
}

export interface AdminRoomDTO {
  id: string;
  propertyId: string;
  roomCode: string;
  occupancyStatus: string;
  visibilityStatus: string;
  isArchived: boolean;
  adminLocked: boolean;
  adminLockReason?: string | null;
  adminLockedAt?: string | null;
  createdAt: string;
}

export interface AdminRoomModerationResponse {
  room: AdminRoomDTO;
}

export type AdminRoomOccupancyStatus =
  | 'VACANT'
  | 'HELD'
  | 'RENTED'
  | 'MAINTENANCE';

export type AdminRoomVisibilityStatus = 'VISIBLE' | 'HIDDEN';

export interface AdminRoomsListParams {
  adminLocked?: 'true' | 'false';
  visibilityStatus?: AdminRoomVisibilityStatus;
  occupancyStatus?: AdminRoomOccupancyStatus;
  keyword?: string;
  page?: number;
  limit?: number;
}

export interface AdminRoomLandlordDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  accountStatus: string;
}

export interface AdminRoomPropertyDTO {
  id: string;
  name: string;
  address: string;
  status: string;
  landlordId: string;
  landlord: AdminRoomLandlordDTO;
}

export interface AdminRoomImageDTO {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

export interface AdminRoomListItemDTO extends AdminRoomDTO {
  floor: number | null;
  areaM2: number;
  maxOccupants: number;
  monthlyRent: number;
  depositRequired: number;
  thumbnailUrl: string | null;
  complaintsCount: number;
  property: AdminRoomPropertyDTO;
}

export interface AdminRoomDetailDTO extends AdminRoomListItemDTO {
  electricityRate: number;
  waterRate: number;
  images: AdminRoomImageDTO[];
  activeComplaintsCount: number;
}

export interface ListAdminRoomsResponse {
  items: AdminRoomListItemDTO[];
  pagination: AdminOperationsPaginationDTO;
}

export interface AdminAuditActorDTO {
  id: string;
  fullName: string;
  email: string;
  role: string;
  accountStatus: string;
}

export interface AdminAuditLogDTO {
  id: string;
  actorId: string | null;
  actor: AdminAuditActorDTO | null;
  entityType: string;
  entityId: string;
  action: string;
  oldData: unknown;
  newData: unknown;
  createdAt: string;
}

export interface AdminAuditLogsListParams {
  entityType?: string;
  entityId?: string;
  action?: string;
  actorId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface ListAdminAuditLogsResponse {
  items: AdminAuditLogDTO[];
  pagination: AdminOperationsPaginationDTO;
}
