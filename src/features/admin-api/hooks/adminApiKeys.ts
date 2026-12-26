import type {
  AdminAuditLogsListParams,
  AdminDashboardOverviewParams,
  AdminDashboardTrendsParams,
  AdminRoomsListParams,
  AdminUsersListParams,
} from '../types';

export const adminApiKeys = {
  all: ['admin-api'] as const,
  admin: (userId: string) => [...adminApiKeys.all, userId] as const,
  dashboard: (userId: string) => [...adminApiKeys.admin(userId), 'dashboard'] as const,
  dashboardOverview: (userId: string, params?: AdminDashboardOverviewParams) =>
    [...adminApiKeys.dashboard(userId), 'overview', params ?? {}] as const,
  dashboardTrends: (userId: string, params?: AdminDashboardTrendsParams) =>
    [...adminApiKeys.dashboard(userId), 'trends', params ?? {}] as const,
  users: (userId: string) => [...adminApiKeys.admin(userId), 'users'] as const,
  usersList: (userId: string, params?: AdminUsersListParams) =>
    [...adminApiKeys.users(userId), 'list', params ?? {}] as const,
  userDetail: (userId: string, targetUserId: string) =>
    [...adminApiKeys.users(userId), 'detail', targetUserId] as const,
  rooms: (userId: string) => [...adminApiKeys.admin(userId), 'rooms'] as const,
  roomsList: (userId: string, params?: AdminRoomsListParams) =>
    [...adminApiKeys.rooms(userId), 'list', params ?? {}] as const,
  roomDetail: (userId: string, roomId: string) =>
    [...adminApiKeys.rooms(userId), 'detail', roomId] as const,
  auditLogs: (userId: string) => [...adminApiKeys.admin(userId), 'audit-logs'] as const,
  auditLogsList: (userId: string, params?: AdminAuditLogsListParams) =>
    [...adminApiKeys.auditLogs(userId), 'list', params ?? {}] as const,
  auditLogDetail: (userId: string, logId: string) =>
    [...adminApiKeys.auditLogs(userId), 'detail', logId] as const,
};
