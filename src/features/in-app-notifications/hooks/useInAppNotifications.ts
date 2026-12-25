import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { inAppNotificationsApi } from '../api/inAppNotificationsApi';
import type { NotificationsListQueryParams } from '../types';
import { inAppNotificationKeys } from './inAppNotificationKeys';

export function useInAppNotifications(params?: NotificationsListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: inAppNotificationKeys.list(userId, params),
    queryFn: ({ signal }) => inAppNotificationsApi.list(params, signal),
    enabled: Boolean(user),
    staleTime: 15_000,
  });
}

export function useUnreadNotificationCount(refetchInterval?: number | false) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: inAppNotificationKeys.unreadCount(userId),
    queryFn: ({ signal }) => inAppNotificationsApi.getUnreadCount(signal),
    enabled: Boolean(user),
    staleTime: 15_000,
    refetchInterval,
  });
}

export function useInAppNotificationDetail(notificationId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = notificationId.trim();

  return useQuery({
    queryKey: inAppNotificationKeys.detail(userId, trimmed),
    queryFn: async ({ signal }) => {
      const detail = await inAppNotificationsApi.getDetail(trimmed, signal);
      queryClient.setQueryData(inAppNotificationKeys.unreadCount(userId), {
        unreadCount: detail.unreadCount,
      });
      void queryClient.invalidateQueries({
        queryKey: inAppNotificationKeys.lists(userId),
      });
      return detail;
    },
    enabled: Boolean(user) && isValidUuid(trimmed),
    staleTime: 15_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (notificationId: string) =>
      inAppNotificationsApi.markAsRead(notificationId),
    onSuccess: (updated) => {
      queryClient.setQueryData(inAppNotificationKeys.unreadCount(userId), {
        unreadCount: updated.unreadCount,
      });
      queryClient.setQueryData(
        inAppNotificationKeys.detail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: inAppNotificationKeys.lists(userId),
      });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: () => inAppNotificationsApi.markAllAsRead(),
    onSuccess: (result) => {
      queryClient.setQueryData(inAppNotificationKeys.unreadCount(userId), {
        unreadCount: result.unreadCount,
      });
      void queryClient.invalidateQueries({
        queryKey: inAppNotificationKeys.lists(userId),
      });
    },
  });
}
