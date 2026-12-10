import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';
import type {
  NotificationListParams,
  NotificationsPageData,
  NotificationUnreadCount,
  ReadAllNotificationsResult,
  ReadNotificationResult,
} from '@/types/notification.types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_NOTIFICATIONS_MOCK === 'true';

function unwrap<Data extends object>(response: Data | ApiResponse<Data>): Data {
  const result = response && 'data' in response ? response.data : response;
  if (!result) throw new Error('Máy chủ không trả về dữ liệu thông báo.');
  return result;
}

export const notificationsApi = {
  async list(userId: string, params: NotificationListParams, signal: AbortSignal): Promise<NotificationsPageData> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      signal.throwIfAborted();
      return notificationsMock.list(userId, params);
    }
    const { data } = await apiClient.get<NotificationsPageData | ApiResponse<NotificationsPageData>>(
      ENDPOINTS.NOTIFICATIONS.LIST, { params, signal },
    );
    const list = unwrap<NotificationsPageData>(data);
    if (!Array.isArray(list.items) || !Number.isSafeInteger(list.total) || !Number.isSafeInteger(list.totalPages)) {
      throw new Error('Danh sách thông báo không hợp lệ.');
    }
    return list;
  },

  async unread(userId: string, signal: AbortSignal): Promise<NotificationUnreadCount> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      signal.throwIfAborted();
      return notificationsMock.unread(userId);
    }
    const { data } = await apiClient.get<NotificationUnreadCount | ApiResponse<NotificationUnreadCount>>(
      ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT, { signal },
    );
    return unwrap<NotificationUnreadCount>(data);
  },

  async markRead(userId: string, id: string): Promise<ReadNotificationResult> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      return notificationsMock.markRead(userId, id);
    }
    const { data } = await apiClient.patch<ReadNotificationResult | ApiResponse<ReadNotificationResult>>(
      ENDPOINTS.NOTIFICATIONS.READ(id),
    );
    return unwrap<ReadNotificationResult>(data);
  },

  async markAllRead(userId: string): Promise<ReadAllNotificationsResult> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      return notificationsMock.markAllRead(userId);
    }
    const { data } = await apiClient.patch<ReadAllNotificationsResult | ApiResponse<ReadAllNotificationsResult>>(
      ENDPOINTS.NOTIFICATIONS.READ_ALL,
    );
    return unwrap<ReadAllNotificationsResult>(data);
  },
};
