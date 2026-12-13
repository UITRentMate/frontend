import type { NotificationItem } from '@/types/notification.types';

export type NotificationKind = 'message' | 'complaint' | 'invoice' | 'incident' | 'contract' | 'system';

export type NotificationReadAction = { id: string } | { all: true };

export interface NotificationRowProps {
  item: NotificationItem;
  isBusy: boolean;
  onRead: (item: NotificationItem, destination?: string) => void;
}
