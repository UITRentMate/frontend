import type { NotificationsListQueryParams } from '../types';

export const inAppNotificationKeys = {
  all: ['in-app-notifications'] as const,
  user: (userId: string) => [...inAppNotificationKeys.all, userId] as const,
  lists: (userId: string) =>
    [...inAppNotificationKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: NotificationsListQueryParams) =>
    [...inAppNotificationKeys.lists(userId), params ?? {}] as const,
  unreadCount: (userId: string) =>
    [...inAppNotificationKeys.user(userId), 'unread-count'] as const,
  detail: (userId: string, notificationId: string) =>
    [...inAppNotificationKeys.user(userId), 'detail', notificationId] as const,
};
