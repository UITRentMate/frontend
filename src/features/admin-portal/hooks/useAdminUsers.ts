import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { adminPortalApi } from '../api/adminPortalApi';
import { ADMIN_USERS_PAGE_SIZE } from '../constants';
import type {
  AdminUserActionInput,
  AdminUserRecord,
  AdminUserRoleFilter,
  AdminUserStatusFilter,
} from '../types';
import {
  filterAdminUsers,
  getUserSummaryStats,
  paginateAdminUsers,
} from '../utils/userHelpers';
import { adminPortalKeys } from './adminPortalKeys';
import { shouldRetryAdminQuery } from '../utils/helpers';

function extractUserErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) {
      return msg;
    }
  }
  return 'Không thể thực hiện thao tác tài khoản. Vui lòng thử lại.';
}

export function useAdminUsersList() {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.users(adminId),
    queryFn: ({ signal }) => adminPortalApi.getUsers(signal),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  const [roleFilter, setRoleFilter] = useState<AdminUserRoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const users = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const stats = useMemo(() => getUserSummaryStats(users), [users]);

  const filteredUsers = useMemo(
    () => filterAdminUsers(users, roleFilter, statusFilter, searchQuery),
    [users, roleFilter, statusFilter, searchQuery],
  );

  const pagination = useMemo(
    () => paginateAdminUsers(filteredUsers, currentPage, ADMIN_USERS_PAGE_SIZE),
    [filteredUsers, currentPage],
  );

  const handleRoleChange = (role: AdminUserRoleFilter) => {
    setRoleFilter(role);
    setCurrentPage(1);
  };

  const handleStatusChange = (status: AdminUserStatusFilter) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setRoleFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return {
    ...query,
    users,
    filteredUsers,
    paginatedUsers: pagination.items,
    stats,
    roleFilter,
    statusFilter,
    searchQuery,
    currentPage: pagination.safePage,
    totalPages: pagination.totalPages,
    pageSize: ADMIN_USERS_PAGE_SIZE,
    setRoleFilter: handleRoleChange,
    setStatusFilter: handleStatusChange,
    setSearchQuery: handleSearchChange,
    setCurrentPage,
    resetFilters,
  };
}

export function useAdminUserDetail(targetUserId: string) {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.userDetail(adminId, targetUserId),
    queryFn: ({ signal }) => adminPortalApi.getUserDetail(targetUserId, signal),
    enabled: Boolean(targetUserId),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  return {
    ...query,
    userRecord: query.data?.data ?? null,
  };
}

export function useAdminUserMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: AdminUserActionInput) => adminPortalApi.performUserAction(input),
    onSuccess: (res, vars) => {
      const updatedUser: AdminUserRecord = res.data;
      queryClient.setQueryData(
        adminPortalKeys.userDetail(adminId, vars.userId),
        res,
      );
      queryClient.setQueryData(adminPortalKeys.users(adminId), (prev: unknown) => {
        if (typeof prev !== 'object' || prev === null || !('data' in prev)) {
          return prev;
        }
        const envelope = prev as { data: AdminUserRecord[] };
        if (!Array.isArray(envelope.data)) {
          return prev;
        }
        return {
          ...envelope,
          data: envelope.data.map((item) =>
            item.id === updatedUser.id ? updatedUser : item,
          ),
        };
      });
      void queryClient.invalidateQueries({ queryKey: adminPortalKeys.users(adminId) });
      setFeedbackError(null);
      setFeedbackSuccess(res.message || 'Đã cập nhật trạng thái tài khoản.');
    },
    onError: (error: unknown) => {
      setFeedbackSuccess(null);
      setFeedbackError(extractUserErrorMessage(error));
    },
  });

  const clearFeedback = () => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
  };

  return {
    performUserAction: mutation.mutateAsync,
    isMutating: mutation.isPending,
    feedbackError,
    feedbackSuccess,
    clearFeedback,
  };
}
