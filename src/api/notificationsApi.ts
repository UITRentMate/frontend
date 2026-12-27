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
import { assertValidUnreadCount, isValidNonNegativeInt } from '@/utils/notificationValidation';

const useMock = import.meta.env.DEV && import.meta.env.VITE_NOTIFICATIONS_MOCK === 'true';

function unwrap<Data extends object>(response: Data | ApiResponse<Data>): Data {
  if (!response || typeof response !== 'object') {
    throw new Error('Máy chủ không trả về dữ liệu thông báo.');
  }
  const result = 'data' in response ? response.data : response;
  if (!result || typeof result !== 'object') {
    throw new Error('Máy chủ không trả về dữ liệu thông báo.');
  }
  return result;
}

export const notificationsApi = {
  async list(
    userId: string,
    params: NotificationListParams,
    signal?: AbortSignal,
  ): Promise<NotificationsPageData> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      signal?.throwIfAborted();
      return notificationsMock.list(userId, params);
    }
    const { data } = await apiClient.get<NotificationsPageData | ApiResponse<NotificationsPageData>>(
      ENDPOINTS.NOTIFICATIONS.LIST, { params, signal },
    );
    const list = unwrap<NotificationsPageData>(data);
    if (
      !Array.isArray(list.items)
      || !isValidNonNegativeInt(list.total)
      || !isValidNonNegativeInt(list.totalPages)
      || !isValidNonNegativeInt(list.unreadCount)
    ) {
      throw new Error('Danh sách thông báo không hợp lệ.');
    }
    return list;
  },

  async unread(userId: string, signal?: AbortSignal): Promise<NotificationUnreadCount> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      signal?.throwIfAborted();
      return notificationsMock.unread(userId);
    }
    const { data } = await apiClient.get<NotificationUnreadCount | ApiResponse<NotificationUnreadCount>>(
      ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT, { signal },
    );
    const result = unwrap<NotificationUnreadCount>(data);
    assertValidUnreadCount(result.unreadCount, 'Số thông báo chưa đọc không hợp lệ.');
    return result;
  },

  async markRead(userId: string, id: string): Promise<ReadNotificationResult> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      return notificationsMock.markRead(userId, id);
    }
    const { data } = await apiClient.patch<ReadNotificationResult | ApiResponse<ReadNotificationResult>>(
      ENDPOINTS.NOTIFICATIONS.READ(id),
    );
    const result = unwrap<ReadNotificationResult>(data);
    assertValidUnreadCount(result.unreadCount, 'Dữ liệu cập nhật thông báo không hợp lệ.');
    return result;
  },

  async markAllRead(userId: string): Promise<ReadAllNotificationsResult> {
    if (useMock) {
      const { notificationsMock } = await import('./notificationsMockData');
      return notificationsMock.markAllRead(userId);
    }
    const { data } = await apiClient.patch<ReadAllNotificationsResult | ApiResponse<ReadAllNotificationsResult>>(
      ENDPOINTS.NOTIFICATIONS.READ_ALL,
    );
    const result = unwrap<ReadAllNotificationsResult>(data);
    assertValidUnreadCount(result.unreadCount, 'Dữ liệu cập nhật thông báo không hợp lệ.');
    return result;
  },
};
