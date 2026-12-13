import type { NotificationItem, NotificationListParams } from '@/types/notification.types';

const fixture: NotificationItem[] = [
  {
    id: 'mock-notification-message', eventType: 'MESSAGE_RECEIVED', category: 'SYSTEM',
    title: 'Tin nhắn mới từ Nguyễn Văn An', content: 'Anh sẽ trao đổi lại về lịch xử lý vòi nước nhé.',
    actionUrl: '/messages', relatedEntityType: 'MESSAGE', relatedEntityId: null,
    payload: { roomCode: 'AG-302', contractCode: 'RM-CTR-001' },
    isRead: false, createdAt: '2027-03-12T10:35:00+07:00',
  },
  {
    id: 'mock-notification-complaint', eventType: 'COMPLAINT_CREATED', category: 'SYSTEM',
    title: 'Bạn đã gửi khiếu nại thành công', content: 'Khiếu nại CMP-2027-001 đã được ghi nhận trên hệ thống.',
    actionUrl: '/complaints', relatedEntityType: 'COMPLAINT', relatedEntityId: null,
    payload: { incidentCode: 'INC-2027-001', roomCode: 'AG-302' },
    isRead: true, createdAt: '2027-03-09T15:45:00+07:00',
  },
  {
    id: 'mock-notification-invoice', eventType: 'INVOICE_ISSUED', category: 'FINANCE',
    title: 'Hóa đơn tiền phòng tháng 03/2027', content: 'Hóa đơn kỳ tháng 03/2027 đã có thông tin chi tiết.',
    actionUrl: '/invoices', relatedEntityType: 'INVOICE', relatedEntityId: null,
    payload: { roomCode: 'AG-302', contractCode: 'RM-CTR-001' },
    isRead: true, createdAt: '2027-03-05T08:00:00+07:00',
  },
  {
    id: 'mock-notification-incident', eventType: 'REPAIR_TICKET_CREATED', category: 'REPAIR',
    title: 'Thông tin sự cố phòng thuê', content: 'Thông tin về sự cố vòi nước bị rò rỉ tại phòng AG-302.',
    actionUrl: '/incidents', relatedEntityType: 'REPAIR_TICKET', relatedEntityId: null,
    payload: { incidentCode: 'INC-2027-001', roomCode: 'AG-302' },
    isRead: false, createdAt: '2027-02-23T14:20:00+07:00',
  },
  {
    id: 'mock-notification-contract', eventType: 'CONTRACT_ACTIVATED', category: 'BOOKING_CONTRACT',
    title: 'Thông tin hợp đồng thuê phòng', content: 'Bạn có thể xem lại thông tin hợp đồng đang lưu trên RentMate.',
    actionUrl: '/contracts', relatedEntityType: 'CONTRACT', relatedEntityId: null,
    payload: { contractCode: 'RM-CTR-001', roomCode: 'AG-302' },
    isRead: true, createdAt: '2026-11-01T09:00:00+07:00',
  },
];

const byUser = new Map<string, NotificationItem[]>();

function getItems(userId: string) {
  const existing = byUser.get(userId);
  if (existing) return existing;
  const items = fixture.map((item) => ({ ...item }));
  byUser.set(userId, items);
  return items;
}

function unread(userId: string) {
  return { unreadCount: getItems(userId).filter((item) => !item.isRead).length };
}

export function resetNotificationsMock(): void {
  byUser.clear();
}

export const notificationsMock = {
  unread,

  list(userId: string, { page, limit, isRead }: NotificationListParams) {
    const items = getItems(userId).filter((item) => isRead === undefined || item.isRead === isRead);
    const safeLimit = limit > 0 ? limit : 1;
    return {
      items: items.slice((page - 1) * safeLimit, page * safeLimit).map((item) => ({ ...item })),
      page,
      limit: safeLimit,
      total: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / safeLimit)),
      ...unread(userId),
    };
  },

  markRead(userId: string, id: string) {
    const item = getItems(userId).find((notification) => notification.id === id);
    if (!item) throw new Error('Không tìm thấy thông báo.');
    item.isRead = true;
    return { ...item, ...unread(userId) };
  },

  markAllRead(userId: string) {
    const { unreadCount: updatedCount } = unread(userId);
    getItems(userId).forEach((item) => { item.isRead = true; });
    return { updatedCount, unreadCount: 0 };
  },
};
