import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notificationKeys } from '@/api/notificationKeys';
import { notificationsApi } from '@/api/notificationsApi';
import { useAuth } from '@/hooks/useAuth';
import type { NotificationItem, NotificationListParams, NotificationUnreadCount } from '@/types/notification.types';
import { getErrorStatusCode, shouldRetryNotificationsQuery } from '@/utils/notificationValidation';
import { tokenStorage } from '@/utils/tokenStorage';

import { NOTIFICATIONS_SEARCH_LIMIT, NOTIFICATION_STYLES } from '../constants';
import { getNotificationContext, getNotificationKind, normalizeNotificationSearch } from '../utils/notificationDisplay';
import type { NotificationReadAction } from '../types';

const MAX_NOTIFICATION_SEARCH_PAGES = 50;

function useNotificationAuthLogout(isError: boolean, error: unknown) {
  const { logout } = useAuth();

  useEffect(() => {
    if (!isError) return;
    if (getErrorStatusCode(error) === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [isError, error, logout]);
}

export function useNotificationsPage(userId: string, params: NotificationListParams, enabled = true) {
  const query = useQuery({
    queryKey: notificationKeys.list(userId, params),
    queryFn: ({ signal }) => notificationsApi.list(userId, params, signal),
    enabled: Boolean(userId) && enabled,
    staleTime: 30_000,
    retry: shouldRetryNotificationsQuery,
  });

  useNotificationAuthLogout(query.isError, query.error);

  return query;
}

export function useNotificationsSearch(userId: string, search: string, unreadOnly: boolean) {
  const normalized = normalizeNotificationSearch(search);

  const query = useQuery({
    queryKey: notificationKeys.search(userId, normalized, unreadOnly),
    queryFn: async ({ signal }) => {
      const matched = new Map<string, NotificationItem>();
      let totalPages = 1;
      for (let page = 1; page <= totalPages; page += 1) {
        const result = await notificationsApi.list(userId, {
          page, limit: NOTIFICATIONS_SEARCH_LIMIT, isRead: unreadOnly ? false : undefined,
        }, signal);
        if (result.items.length === 0) break;
        for (const item of result.items) {
          const category = NOTIFICATION_STYLES[getNotificationKind(item)].label;
          const text = [item.title, item.content, getNotificationContext(item), category].join(' ');
          if (normalizeNotificationSearch(text).includes(normalized)) matched.set(item.id, item);
        }
        totalPages = Math.min(result.totalPages, MAX_NOTIFICATION_SEARCH_PAGES);
      }
      return [...matched.values()];
    },
    enabled: Boolean(userId && normalized),
    staleTime: 30_000,
    retry: shouldRetryNotificationsQuery,
  });

  useNotificationAuthLogout(query.isError, query.error);

  return query;
}

export function useReadNotification(userId: string) {
  const client = useQueryClient();
  const unreadKey = notificationKeys.unread(userId);
  const mutation = useMutation({
    scope: { id: `notifications-read-${userId}` },
    mutationFn: async (action: NotificationReadAction): Promise<NotificationUnreadCount> => 'all' in action
      ? notificationsApi.markAllRead(userId)
      : notificationsApi.markRead(userId, action.id),
    onSuccess: async ({ unreadCount }) => {
      await client.cancelQueries({ queryKey: unreadKey, exact: true });
      client.setQueryData(unreadKey, { unreadCount });
      void client.invalidateQueries({ queryKey: notificationKeys.lists(userId) });
    },
  });

  useNotificationAuthLogout(mutation.isError, mutation.error);

  return mutation;
}
