import type { ManagedComplaintsListQueryParams } from '../types';

export const complaintsManagementKeys = {
  all: ['complaints-management'] as const,
  user: (userId: string) => [...complaintsManagementKeys.all, userId] as const,
  lists: (userId: string) =>
    [...complaintsManagementKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: ManagedComplaintsListQueryParams) =>
    [...complaintsManagementKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, complaintId: string) =>
    [...complaintsManagementKeys.user(userId), 'detail', complaintId] as const,
};
