import type { NotificationListParams } from '@/types/notification.types';

export const notificationKeys = {
  all: ['notifications'] as const,
  user: (userId: string) => [...notificationKeys.all, userId] as const,
  lists: (userId: string) => [...notificationKeys.user(userId), 'list'] as const,
  list: (userId: string, params: NotificationListParams) => [...notificationKeys.lists(userId), params] as const,
  search: (userId: string, search: string, unreadOnly: boolean) => [...notificationKeys.lists(userId), 'search', search, unreadOnly] as const,
  unread: (userId: string) => [...notificationKeys.user(userId), 'unread'] as const,
};
