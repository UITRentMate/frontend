import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notificationKeys } from '@/api/notificationKeys';
import { notificationsApi } from '@/api/notificationsApi';
import type { NotificationItem, NotificationListParams, NotificationUnreadCount } from '@/types/notification.types';

import { NOTIFICATIONS_SEARCH_LIMIT, NOTIFICATION_STYLES } from '../constants';
import { getNotificationContext, getNotificationKind, normalizeNotificationSearch } from '../utils/notificationDisplay';
import type { NotificationReadAction } from '../types';

export function useNotificationsPage(userId: string, params: NotificationListParams, enabled = true) {
  return useQuery({
    queryKey: notificationKeys.list(userId, params),
    queryFn: ({ signal }) => notificationsApi.list(userId, params, signal),
    enabled: Boolean(userId) && enabled,
    staleTime: 30_000,
    retry: false,
  });
}

export function useNotificationsSearch(userId: string, search: string, unreadOnly: boolean) {
  const normalized = normalizeNotificationSearch(search);

  return useQuery({
    queryKey: notificationKeys.search(userId, normalized, unreadOnly),
    queryFn: async ({ signal }) => {
      const matched = new Map<string, NotificationItem>();
      let totalPages = 1;
      for (let page = 1; page <= totalPages; page += 1) {
        const result = await notificationsApi.list(userId, {
          page, limit: NOTIFICATIONS_SEARCH_LIMIT, isRead: unreadOnly ? false : undefined,
        }, signal);
        for (const item of result.items) {
          const category = NOTIFICATION_STYLES[getNotificationKind(item)].label;
          const text = [item.title, item.content, getNotificationContext(item), category].join(' ');
          if (normalizeNotificationSearch(text).includes(normalized)) matched.set(item.id, item);
        }
        totalPages = Math.min(result.totalPages, 10_000);
      }
      return [...matched.values()];
    },
    enabled: Boolean(userId && normalized),
    staleTime: 30_000,
    retry: false,
  });
}

export function useReadNotification(userId: string) {
  const client = useQueryClient();
  const unreadKey = notificationKeys.unread(userId);
  return useMutation({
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
}
