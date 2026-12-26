import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { adminDashboardApi } from '../api/adminDashboardApi';
import { adminOperationsApi } from '../api/adminOperationsApi';
import type {
  AdminAuditLogsListParams,
  AdminDashboardOverviewParams,
  AdminDashboardTrendsParams,
  AdminRoomsListParams,
  AdminUsersListParams,
  ReasonOptionalPayload,
  ReasonRequiredPayload,
  WarnAdminUserPayload,
} from '../types';
import { adminApiKeys } from './adminApiKeys';

export function useAdminDashboardOverview(params?: AdminDashboardOverviewParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: adminApiKeys.dashboardOverview(userId, params),
    queryFn: ({ signal }) => adminDashboardApi.getOverview(params, signal),
    enabled: user?.role === 'admin',
    // Matches Cache-Control: no-store
    staleTime: 0,
    gcTime: 60_000,
  });
}

export function useAdminDashboardTrends(params?: AdminDashboardTrendsParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: adminApiKeys.dashboardTrends(userId, params),
    queryFn: ({ signal }) => adminDashboardApi.getTrends(params, signal),
    enabled: user?.role === 'admin',
    staleTime: 0,
    gcTime: 60_000,
  });
}

export function useAdminOperationsUsers(params?: AdminUsersListParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: adminApiKeys.usersList(userId, params),
    queryFn: ({ signal }) => adminOperationsApi.listUsers(params, signal),
    enabled: user?.role === 'admin',
    staleTime: 30_000,
  });
}

export function useAdminOperationsUserDetail(targetUserId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = targetUserId.trim();

  return useQuery({
    queryKey: adminApiKeys.userDetail(userId, trimmed),
    queryFn: ({ signal }) => adminOperationsApi.getUserDetail(trimmed, signal),
    enabled: user?.role === 'admin' && isValidUuid(trimmed),
    staleTime: 0,
    gcTime: 60_000,
  });
}

export function useLockAdminUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      targetUserId,
      payload,
    }: {
      targetUserId: string;
      payload: ReasonRequiredPayload;
    }) => adminOperationsApi.lockUser(targetUserId, payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.userDetail(userId, result.user.id),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.users(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.auditLogs(userId),
      });
    },
  });
}

export function useUnlockAdminUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      targetUserId,
      payload,
    }: {
      targetUserId: string;
      payload?: ReasonOptionalPayload;
    }) => adminOperationsApi.unlockUser(targetUserId, payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.userDetail(userId, result.user.id),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.users(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.auditLogs(userId),
      });
    },
  });
}

export function useWarnAdminUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      targetUserId,
      payload,
    }: {
      targetUserId: string;
      payload: WarnAdminUserPayload;
    }) => adminOperationsApi.warnUser(targetUserId, payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.userDetail(userId, result.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.auditLogs(userId),
      });
    },
  });
}

export function useAdminOperationsRooms(params?: AdminRoomsListParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: adminApiKeys.roomsList(userId, params),
    queryFn: ({ signal }) => adminOperationsApi.listRooms(params, signal),
    enabled: user?.role === 'admin',
    staleTime: 30_000,
  });
}

export function useAdminOperationsRoomDetail(roomId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = roomId.trim();

  return useQuery({
    queryKey: adminApiKeys.roomDetail(userId, trimmed),
    queryFn: ({ signal }) => adminOperationsApi.getRoomDetail(trimmed, signal),
    enabled: user?.role === 'admin' && isValidUuid(trimmed),
    staleTime: 15_000,
  });
}

export function useLockAdminRoom() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload: ReasonRequiredPayload;
    }) => adminOperationsApi.lockRoom(roomId, payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.roomDetail(userId, result.room.id),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.rooms(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.auditLogs(userId),
      });
    },
  });
}

export function useUnlockAdminRoom() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload?: ReasonOptionalPayload;
    }) => adminOperationsApi.unlockRoom(roomId, payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.roomDetail(userId, result.room.id),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.rooms(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.auditLogs(userId),
      });
    },
  });
}

export function useAdminAuditLogs(
  params?: AdminAuditLogsListParams,
  enabled = true,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: adminApiKeys.auditLogsList(userId, params),
    queryFn: ({ signal }) => adminOperationsApi.listAuditLogs(params, signal),
    enabled: user?.role === 'admin' && enabled,
    staleTime: 15_000,
  });
}

export function useAdminAuditLogDetail(logId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = logId.trim();

  return useQuery({
    queryKey: adminApiKeys.auditLogDetail(userId, trimmed),
    queryFn: ({ signal }) => adminOperationsApi.getAuditLogDetail(trimmed, signal),
    enabled: user?.role === 'admin' && isValidUuid(trimmed),
    staleTime: 60_000,
  });
}
