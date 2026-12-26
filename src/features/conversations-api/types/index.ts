export type ConversationCategory = 'ROOM_TOUR' | 'ROOM_RENTAL' | 'ROOMMATE';

export type ConversationRelatedType =
  | 'ROOM_INQUIRY'
  | 'VIEWING_APPOINTMENT'
  | 'RENTAL_REQUEST'
  | 'CONTRACT'
  | 'REPAIR_TICKET'
  | 'ROOMMATE_CONNECTION'
  | 'ROOMMATE_GROUP';

export type MessageDirection = 'incoming' | 'outgoing';

export interface OpenConversationRequest {
  relatedType: ConversationRelatedType;
  relatedId: string;
}

export interface SendMessageInput {
  content?: string;
  text?: string;
  file?: File | null;
}

export interface SendMessageFileLike {
  type: string;
  size: number;
}

export interface SendMessageValidationInput {
  content?: string;
  text?: string;
  file?: SendMessageFileLike | null;
}

export interface ConversationListParams {
  category?: ConversationCategory;
  search?: string;
  page?: number;
  limit?: number;
}

export interface MessageHistoryParams {
  before?: string;
  limit?: number;
  direction?: MessageDirection;
  attachment?: boolean;
}

export interface ParticipantSummary {
  userId: string;
  fullName: string;
  role: string;
  avatarUrl: string | null;
  lastReadAt: string | null;
}

export interface ConversationMetadata {
  roomId: string | null;
  roomCode: string | null;
  propertyName: string | null;
  roommateGroupId: string | null;
  roommateGroupName: string | null;
  relatedStatus: string | null;
}

export interface ConversationSummary {
  id: string;
  category: ConversationCategory;
  relatedType: ConversationRelatedType;
  relatedId: string;
  roomId: string | null;
  roommateGroupId: string | null;
  title: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  isLocked: boolean;
  canSend: boolean;
  canDelete: boolean;
  lockReason: string | null;
  participants: ParticipantSummary[];
  metadata: ConversationMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessageAttachment {
  url: string;
  name: string | null;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  content: string;
  direction: MessageDirection;
  attachment: ConversationMessageAttachment | null;
  createdAt: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: ConversationMessage[];
  nextBefore: string | null;
  hasMore: boolean;
}

export interface ConversationCategoryCounts {
  ROOM_TOUR: number;
  ROOM_RENTAL: number;
  ROOMMATE: number;
}

export interface ConversationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ConversationListData {
  items: ConversationSummary[];
  totalUnreadCount: number;
  categoryCounts: ConversationCategoryCounts;
  pagination: ConversationPagination;
}

export interface MessageHistoryData {
  items: ConversationMessage[];
  nextBefore: string | null;
  hasMore: boolean;
}

export interface MarkReadData {
  conversationId: string;
  lastReadAt: string;
  unreadCount: 0;
}

export interface DeleteConversationData {
  conversationId: string;
  deleted: true;
}

export interface LiveMessageDetailProps {
  id: string;
}
