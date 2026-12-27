export type MessageThreadCategory = 'ROOM_RENTAL' | 'ROOM_TOUR' | 'ROOMMATE';

export type MessageFilterCategory = 'ALL' | MessageThreadCategory;

export type MessageAvatarTone = 'brand' | 'info' | 'eco';

export interface MessageConversationItem {
  id: string;
  participantName: string;
  participantInitials: string;
  avatarTone: MessageAvatarTone;
  category: MessageThreadCategory;
  roomShortLabel: string;
  contractCode?: string;
  categoryBadgeLabel?: string;
  lastMessagePreview: string;
  lastMessageAt: string; // 'HH:mm · DD/MM/YYYY'
  unreadCount: number;
}

export interface MessageAttachment {
  name: string;
  url: string;
}

export interface MessageEntry {
  id: string;
  direction: 'incoming' | 'outgoing';
  text: string;
  sentAt: string;
  attachment?: MessageAttachment;
}

export interface MessageConversationDetail {
  conversation: MessageConversationItem;
  participantRoleLabel?: string;
  roomId?: string;
  roomLinkLabel?: string;
  incidentCode?: string;
  messages: MessageEntry[];
}

export interface SendMessagePayload {
  text: string;
  file?: File;
}

export type MessageCategoryCounts = Record<MessageFilterCategory, number>;

export interface MessageListQueryParams {
  page?: number;
  limit?: number;
  category?: MessageFilterCategory;
  search?: string;
}

export interface MessageListResponse {
  items: MessageConversationItem[];
  page: number;
  limit: number;
  total: number;
  categoryCounts?: MessageCategoryCounts;
  totalUnreadCount?: number;
}

export interface EnrichedMessageListResponse extends Omit<MessageListResponse, 'categoryCounts'> {
  categoryCounts: Partial<MessageCategoryCounts>;
  totalUnreadCount: number;
  categoryCountsReady: boolean;
}

export interface MessageCategoryTabOption {
  value: MessageFilterCategory;
  label: string;
}

export interface MessageAvatarToneVisualMeta {
  containerClassName: string;
}

export type MessagePaginationEntry =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: string };
