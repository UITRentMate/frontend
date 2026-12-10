import type { NotificationKind } from './types';

export const NOTIFICATIONS_PAGE_SIZE = 10;
export const NOTIFICATIONS_SEARCH_LIMIT = 50;

export const NOTIFICATION_STYLES: Record<
  NotificationKind,
  { label: string; action: string; chip: string; unread: string }
> = {
  message: { label: 'Tin nhắn', action: 'Xem tin nhắn', chip: 'bg-brand-50 text-brand-700', unread: 'border-l-brand-500 bg-brand-50/45' },
  complaint: { label: 'Khiếu nại', action: 'Xem khiếu nại', chip: 'bg-brand-50 text-brand-700', unread: 'border-l-brand-400 bg-brand-50/45' },
  invoice: { label: 'Hóa đơn', action: 'Xem hóa đơn', chip: 'bg-success-soft text-secondary-700', unread: 'border-l-success bg-success-soft/60' },
  incident: { label: 'Sự cố', action: 'Xem sự cố', chip: 'bg-warning-border/60 text-warning-text', unread: 'border-l-warning bg-warning-soft/55' },
  contract: { label: 'Hợp đồng', action: 'Xem hợp đồng', chip: 'bg-brand-50 text-brand-700', unread: 'border-l-brand-400 bg-brand-50/45' },
  system: { label: 'Hệ thống', action: 'Xem thông tin', chip: 'bg-brand-50 text-brand-700', unread: 'border-l-brand-400 bg-brand-50/45' },
};
