import type { MessageConversationItem } from '../types/message.types';

export const MOCK_MESSAGES: MessageConversationItem[] = [
  {
    id: 'msg-thread-001',
    participantName: 'Nguyễn Văn An',
    participantInitials: 'NA',
    avatarTone: 'brand',
    category: 'ROOM_RENTAL',
    roomShortLabel: 'Phòng AG-302',
    contractCode: 'RM-CTR-001',
    lastMessagePreview: 'Anh sẽ trao đổi lại về lịch xử lý vòi nước nhé.',
    lastMessageAt: '10:35 · 12/03/2027',
    unreadCount: 1,
  },
  {
    id: 'msg-thread-002',
    participantName: 'Trần Minh Đức',
    participantInitials: 'MĐ',
    avatarTone: 'info',
    category: 'ROOM_TOUR',
    roomShortLabel: 'Phòng B-205',
    categoryBadgeLabel: 'Lịch hẹn xem phòng',
    lastMessagePreview: 'Mình xác nhận lại khung giờ xem phòng nhé.',
    lastMessageAt: '16:20 · 11/03/2027',
    unreadCount: 0,
  },
  {
    id: 'msg-thread-003',
    participantName: 'Lê Thu Hà',
    participantInitials: 'TH',
    avatarTone: 'eco',
    category: 'ROOM_RENTAL',
    roomShortLabel: 'Phòng C-104',
    lastMessagePreview: 'Cảm ơn bạn, mình đã nhận được thông tin.',
    lastMessageAt: '09:10 · 10/03/2027',
    unreadCount: 0,
  },
];
