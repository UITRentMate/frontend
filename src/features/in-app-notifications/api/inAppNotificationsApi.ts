import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuidV4,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  MarkAllNotificationsReadResponse,
  NotificationActionResponse,
  NotificationsListQueryParams,
  PaginatedNotificationsResponse,
  UnreadNotificationCountResponse,
} from '../types';
import { buildNotificationsListParams } from '../utils/validation';

const NOTIFICATION_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  NOTIFICATION_NOT_FOUND:
    'Thông báo không tồn tại hoặc bạn không có quyền truy cập.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Tham số truy vấn thông báo không hợp lệ.',
};

export const inAppNotificationsApi = {
  async list(
    params?: NotificationsListQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedNotificationsResponse> {
    const query = buildNotificationsListParams(params);
    try {
      const response = await apiClient.get<PaginatedNotificationsResponse>(
        ENDPOINTS.IN_APP_NOTIFICATIONS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        NOTIFICATION_ERROR_MESSAGES,
        'Không thể tải danh sách thông báo.',
      );
    }
  },

  async getUnreadCount(
    signal?: AbortSignal,
  ): Promise<UnreadNotificationCountResponse> {
    try {
      const response = await apiClient.get<UnreadNotificationCountResponse>(
        ENDPOINTS.IN_APP_NOTIFICATIONS.UNREAD_COUNT,
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        NOTIFICATION_ERROR_MESSAGES,
        'Không thể tải số thông báo chưa đọc.',
      );
    }
  },

  async getDetail(
    notificationId: string,
    signal?: AbortSignal,
  ): Promise<NotificationActionResponse> {
    const id = assertUuidV4(notificationId, 'Mã thông báo');
    try {
      const response = await apiClient.get<NotificationActionResponse>(
        ENDPOINTS.IN_APP_NOTIFICATIONS.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        NOTIFICATION_ERROR_MESSAGES,
        'Không thể tải chi tiết thông báo.',
      );
    }
  },

  async markAsRead(
    notificationId: string,
  ): Promise<NotificationActionResponse> {
    const id = assertUuidV4(notificationId, 'Mã thông báo');
    try {
      const response = await apiClient.patch<NotificationActionResponse>(
        ENDPOINTS.IN_APP_NOTIFICATIONS.MARK_READ(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        NOTIFICATION_ERROR_MESSAGES,
        'Không thể đánh dấu đã đọc.',
      );
    }
  },

  async markAllAsRead(): Promise<MarkAllNotificationsReadResponse> {
    try {
      const response = await apiClient.patch<MarkAllNotificationsReadResponse>(
        ENDPOINTS.IN_APP_NOTIFICATIONS.READ_ALL,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        NOTIFICATION_ERROR_MESSAGES,
        'Không thể đánh dấu tất cả thông báo đã đọc.',
      );
    }
  },
};

export default inAppNotificationsApi;
