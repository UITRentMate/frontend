export interface NotificationItem {
  id: string;
  eventType: string;
  category: string;
  title: string;
  content: string | null;
  actionUrl: string | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  payload: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsPageData {
  items: NotificationItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  unreadCount: number;
}

export interface NotificationListParams {
  page: number;
  limit: number;
  isRead?: boolean;
}

export interface NotificationUnreadCount {
  unreadCount: number;
}

export type ReadNotificationResult = NotificationItem & NotificationUnreadCount;

export interface ReadAllNotificationsResult extends NotificationUnreadCount {
  updatedCount: number;
}
