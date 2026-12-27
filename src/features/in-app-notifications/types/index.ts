export type InAppNotificationCategory =
  | 'BOOKING_CONTRACT'
  | 'FINANCE'
  | 'REPAIR'
  | 'ROOMMATE'
  | 'SYSTEM';

export interface InAppNotificationPayloadDTO {
  content?: string | null;
  actionUrl?: string | null;
  relatedEntityType?: string | null;
  relatedEntityId?: string | null;
  metadata?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface InAppNotificationItemDTO {
  id: string;
  eventType: string;
  category: InAppNotificationCategory;
  title: string;
  content: string | null;
  actionUrl: string | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  payload: InAppNotificationPayloadDTO | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsListQueryParams {
  page?: number;
  limit?: number;
  pageSize?: number;
  isRead?: boolean;
  category?: InAppNotificationCategory;
  eventType?: string;
}

export interface PaginatedNotificationsResponse {
  items: InAppNotificationItemDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
}

export interface UnreadNotificationCountResponse {
  unreadCount: number;
}

export interface NotificationActionResponse extends InAppNotificationItemDTO {
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  updatedCount: number;
  unreadCount: 0;
}

export * from './pr4bLive.types';
