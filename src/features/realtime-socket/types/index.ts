import type {
  ConversationMessage,
  ConversationMessageAttachment,
  MessageDirection,
} from '@/features/conversations-api/types';

export const SOCKET_EVENTS = {
  // Client -> Server
  CONVERSATION_JOIN: 'conversation:join',
  CONVERSATION_LEAVE: 'conversation:leave',
  CONVERSATION_TYPING: 'conversation:typing',
  MESSAGE_SEND: 'message:send',
  // Server -> Client
  MESSAGE_NEW: 'message:new',
  MESSAGES_READ: 'messages:read',
  CONVERSATION_UPDATED: 'conversation:updated',
  CONVERSATION_DELETED: 'conversation:deleted',
  NOTIFICATION_NEW: 'notification:new',
} as const;

export const CHAT_LIMITS = {
  MAX_MESSAGE_LENGTH: 2000,
  MAX_HTTP_BUFFER_SIZE_BYTES: 64 * 1024,
  DEFAULT_SOCKET_PATH: '/socket.io',
  DEFAULT_ACK_TIMEOUT_MS: 8000,
} as const;

export type SocketAckErrorCode =
  | 'INVALID_CONVERSATION_ID'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_IN_ROOM'
  | 'NOT_FOUND'
  | 'CONVERSATION_LOCKED'
  | 'RATE_LIMITED'
  | 'NOT_IMPLEMENTED'
  | 'INTERNAL_ERROR'
  | 'INTERNAL_SERVER_ERROR'
  | 'DISCONNECTED'
  | 'ACK_TIMEOUT';

export interface SocketAckSuccess {
  ok: true;
  conversationId: string;
  data?: ConversationMessage;
}

export interface SocketAckFailure {
  ok: false;
  error: SocketAckErrorCode;
  statusCode?: number;
  message: string;
}

export type SocketAckResponse = SocketAckSuccess | SocketAckFailure;

export interface ConversationTypingEvent {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

export interface BroadcastMessagePayload {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  content: string;
  attachment: ConversationMessageAttachment | null;
  createdAt: string;
}

export interface MessageCreatedEvent {
  conversationId: string;
  participantIds: string[];
  message: BroadcastMessagePayload;
  lastMessagePreview: string;
  lastMessageAt: string;
}

export interface MessagesReadEvent {
  conversationId: string;
  userId: string;
  participantIds: string[];
  lastReadAt: string;
  unreadCount: number;
}

export interface ConversationUpdatedEvent {
  conversationId: string;
  participantIds: string[];
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  isLocked: boolean;
  canSend: boolean;
  canDelete: boolean;
  updatedAt: string;
}

export interface ConversationDeletedEvent {
  conversationId: string;
  participantIds: string[];
  deletedAt: string;
  removedUserId?: string;
  hardDeleted?: boolean;
}

export interface NotificationNewEvent {
  id: string;
  recipientId: string;
  title: string;
  eventType: string;
  category: string;
  payload: Record<string, unknown> | null;
  isRead: false;
  createdAt: string;
}

export interface RealtimeConnectOptions {
  url: string;
  accessToken: string;
  path?: string;
}

export interface ResolveRealtimeSocketConfigInput {
  apiBaseUrl?: string;
  socketUrl?: string;
  socketPath?: string;
  originFallback?: string;
}

export interface ResolvedRealtimeSocketConfig {
  url: string;
  path: string;
}

export interface RealtimeClientFactoryOptions {
  path: string;
  withCredentials: boolean;
  auth: {
    token: string;
  };
}

export type RealtimeEventListener<T> = (payload: T) => void;

export interface RealtimeSocketLike {
  readonly connected: boolean;
  on(event: string, listener: (...args: unknown[]) => void): void;
  off(event: string, listener?: (...args: unknown[]) => void): void;
  emit(
    event: string,
    payload: unknown,
    ack?: (response: SocketAckResponse) => void,
  ): void;
  disconnect(): void;
}

export type RealtimeSocketConnectFactory = (
  url: string,
  options: RealtimeClientFactoryOptions,
) => RealtimeSocketLike;

export interface RealtimeSocketManagerOptions {
  connectFactory?: RealtimeSocketConnectFactory;
  ackTimeoutMs?: number;
}

export type SocketUnsubscribe = () => void;

export interface BroadcastMessageWithDirection extends BroadcastMessagePayload {
  direction: MessageDirection;
}
