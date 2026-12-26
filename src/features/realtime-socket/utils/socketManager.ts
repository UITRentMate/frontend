import { io } from 'socket.io-client';

import type { MessageDirection } from '@/features/conversations-api/types';
import { isValidUuid, normalizeUuidId } from '@/utils/contractValidators';

import {
  CHAT_LIMITS,
  SOCKET_EVENTS,
  type ConversationDeletedEvent,
  type ConversationTypingEvent,
  type ConversationUpdatedEvent,
  type MessageCreatedEvent,
  type MessagesReadEvent,
  type NotificationNewEvent,
  type RealtimeClientFactoryOptions,
  type RealtimeConnectOptions,
  type RealtimeEventListener,
  type RealtimeSocketConnectFactory,
  type RealtimeSocketLike,
  type RealtimeSocketManagerOptions,
  type ResolveRealtimeSocketConfigInput,
  type ResolvedRealtimeSocketConfig,
  type SocketAckResponse,
  type SocketUnsubscribe,
} from '../types';

export function normalizeSocketUuid(id: string): string {
  return normalizeUuidId(id);
}

export function resolveRealtimeSocketConfig(
  input: ResolveRealtimeSocketConfigInput = {},
): ResolvedRealtimeSocketConfig {
  const defaultOrigin = input.originFallback?.trim().replace(/\/+$/, '')
    || (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:5000');

  const explicitUrl = input.socketUrl?.trim().replace(/\/+$/, '');
  let url = explicitUrl || '';

  if (!url) {
    const apiBase = input.apiBaseUrl?.trim() || 'http://localhost:5000/api/v1';
    if (apiBase.startsWith('/')) {
      url = defaultOrigin;
    } else {
      try {
        url = new URL(apiBase).origin;
      } catch {
        url = defaultOrigin;
      }
    }
  }

  const rawPath = input.socketPath?.trim() || CHAT_LIMITS.DEFAULT_SOCKET_PATH;
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

  return { url, path };
}

export function buildUserRoom(userId: string): string {
  return `user:${normalizeUuidId(userId)}`;
}

export function buildConversationRoom(conversationId: string): string {
  return `conversation:${normalizeUuidId(conversationId)}`;
}

export function inferMessageDirection(
  senderId: string,
  currentUserId: string,
): MessageDirection {
  const normalizedSender = normalizeUuidId(senderId);
  const normalizedCurrent = normalizeUuidId(currentUserId);
  return normalizedSender && normalizedCurrent && normalizedSender === normalizedCurrent
    ? 'outgoing'
    : 'incoming';
}

export const defaultSocketConnectFactory: RealtimeSocketConnectFactory = (
  url: string,
  options: RealtimeClientFactoryOptions,
): RealtimeSocketLike => {
  const client = io(url, {
    path: options.path,
    withCredentials: options.withCredentials,
    auth: options.auth,
    autoConnect: true,
    transports: ['websocket', 'polling'],
  });
  return client as unknown as RealtimeSocketLike;
};

export function createRealtimeSocketManager(options: RealtimeSocketManagerOptions = {}) {
  const connectFactory = options.connectFactory ?? defaultSocketConnectFactory;
  const ackTimeoutMs = options.ackTimeoutMs ?? CHAT_LIMITS.DEFAULT_ACK_TIMEOUT_MS;
  let socket: RealtimeSocketLike | null = null;
  const registeredListeners: Array<{ event: string; handler: (...args: unknown[]) => void }> = [];

  function detachAllFromSocket(target: RealtimeSocketLike): void {
    for (const entry of registeredListeners) {
      target.off(entry.event, entry.handler);
    }
  }

  function attachAllToSocket(target: RealtimeSocketLike): void {
    for (const entry of registeredListeners) {
      target.on(entry.event, entry.handler);
    }
  }

  function registerListener<T>(
    event: string,
    listener: RealtimeEventListener<T>,
  ): SocketUnsubscribe {
    const handler = (...args: unknown[]) => {
      listener(args[0] as T);
    };
    registeredListeners.push({ event, handler });
    if (socket) {
      socket.on(event, handler);
    }

    return () => {
      if (socket) {
        socket.off(event, handler);
      }
      const index = registeredListeners.findIndex(
        (entry) => entry.event === event && entry.handler === handler,
      );
      if (index !== -1) registeredListeners.splice(index, 1);
    };
  }

  function emitWithAck(event: string, payload: unknown): Promise<SocketAckResponse> {
    if (!socket || !socket.connected) {
      return Promise.resolve({
        ok: false,
        error: 'DISCONNECTED',
        message: 'Kết nối realtime chưa sẵn sàng.',
      });
    }

    return new Promise<SocketAckResponse>((resolve) => {
      let settled = false;
      const timer = globalThis.setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve({
          ok: false,
          error: 'ACK_TIMEOUT',
          message: 'Quá thời gian chờ phản hồi từ máy chủ realtime.',
        });
      }, ackTimeoutMs);

      try {
        socket?.emit(event, payload, (ack) => {
          if (settled) return;
          settled = true;
          globalThis.clearTimeout(timer);
          if (!ack || typeof ack !== 'object' || typeof ack.ok !== 'boolean') {
            resolve({
              ok: false,
              error: 'INTERNAL_ERROR',
              message: 'Phản hồi realtime không hợp lệ.',
            });
            return;
          }
          resolve(ack);
        });
      } catch {
        if (!settled) {
          settled = true;
          globalThis.clearTimeout(timer);
          resolve({
            ok: false,
            error: 'INTERNAL_ERROR',
            message: 'Không thể gửi sự kiện realtime.',
          });
        }
      }
    });
  }

  function validateNormalizedConversationId(
    conversationId: string,
  ): { normalized?: string; error?: SocketAckResponse } {
    const normalized = normalizeSocketUuid(conversationId);
    if (!isValidUuid(normalized)) {
      return {
        error: {
          ok: false,
          error: 'INVALID_CONVERSATION_ID',
          message: 'conversationId không đúng định dạng UUID.',
        },
      };
    }
    return { normalized };
  }

  return {
    connect(connectOptions: RealtimeConnectOptions): RealtimeSocketLike {
      const token = connectOptions.accessToken.trim();
      if (!token) {
        throw new Error('Cần JWT access token để kết nối Socket.IO realtime.');
      }
      if (socket) {
        detachAllFromSocket(socket);
        socket.disconnect();
        socket = null;
      }
      socket = connectFactory(connectOptions.url, {
        path: connectOptions.path ?? CHAT_LIMITS.DEFAULT_SOCKET_PATH,
        withCredentials: true,
        auth: { token },
      });
      attachAllToSocket(socket);
      return socket;
    },

    disconnect(): void {
      if (!socket) return;
      detachAllFromSocket(socket);
      socket.disconnect();
      socket = null;
    },

    clearListeners(): void {
      if (socket) {
        detachAllFromSocket(socket);
      }
      registeredListeners.length = 0;
    },

    isConnected(): boolean {
      return Boolean(socket?.connected);
    },

    async joinConversation(conversationId: string): Promise<SocketAckResponse> {
      const checked = validateNormalizedConversationId(conversationId);
      if (checked.error || !checked.normalized) {
        return checked.error ?? {
          ok: false,
          error: 'INVALID_CONVERSATION_ID',
          message: 'conversationId không đúng định dạng UUID.',
        };
      }
      return emitWithAck(SOCKET_EVENTS.CONVERSATION_JOIN, {
        conversationId: checked.normalized,
      });
    },

    async leaveConversation(conversationId: string): Promise<SocketAckResponse> {
      const checked = validateNormalizedConversationId(conversationId);
      if (checked.error || !checked.normalized) {
        return checked.error ?? {
          ok: false,
          error: 'INVALID_CONVERSATION_ID',
          message: 'conversationId không đúng định dạng UUID.',
        };
      }
      return emitWithAck(SOCKET_EVENTS.CONVERSATION_LEAVE, {
        conversationId: checked.normalized,
      });
    },

    async setTyping(conversationId: string, isTyping: boolean): Promise<SocketAckResponse> {
      const checked = validateNormalizedConversationId(conversationId);
      if (checked.error || !checked.normalized) {
        return checked.error ?? {
          ok: false,
          error: 'INVALID_CONVERSATION_ID',
          message: 'conversationId không đúng định dạng UUID.',
        };
      }
      return emitWithAck(SOCKET_EVENTS.CONVERSATION_TYPING, {
        conversationId: checked.normalized,
        isTyping: Boolean(isTyping),
      });
    },

    async sendMessage(conversationId: string, content: string): Promise<SocketAckResponse> {
      const checked = validateNormalizedConversationId(conversationId);
      if (checked.error || !checked.normalized) {
        return checked.error ?? {
          ok: false,
          error: 'INVALID_CONVERSATION_ID',
          message: 'conversationId không đúng định dạng UUID.',
        };
      }
      const trimmed = content.trim();
      if (!trimmed || trimmed.length > CHAT_LIMITS.MAX_MESSAGE_LENGTH) {
        return {
          ok: false,
          error: 'VALIDATION_ERROR',
          statusCode: 400,
          message: `Nội dung tin nhắn phải từ 1 đến ${CHAT_LIMITS.MAX_MESSAGE_LENGTH} ký tự.`,
        };
      }
      return emitWithAck(SOCKET_EVENTS.MESSAGE_SEND, {
        conversationId: checked.normalized,
        content: trimmed,
      });
    },

    onTyping(listener: RealtimeEventListener<ConversationTypingEvent>): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.CONVERSATION_TYPING, listener);
    },

    onMessageNew(listener: RealtimeEventListener<MessageCreatedEvent>): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.MESSAGE_NEW, listener);
    },

    onMessagesRead(listener: RealtimeEventListener<MessagesReadEvent>): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.MESSAGES_READ, listener);
    },

    onConversationUpdated(
      listener: RealtimeEventListener<ConversationUpdatedEvent>,
    ): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.CONVERSATION_UPDATED, listener);
    },

    onConversationDeleted(
      listener: RealtimeEventListener<ConversationDeletedEvent>,
    ): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.CONVERSATION_DELETED, listener);
    },

    onNotificationNew(
      listener: RealtimeEventListener<NotificationNewEvent>,
    ): SocketUnsubscribe {
      return registerListener(SOCKET_EVENTS.NOTIFICATION_NEW, listener);
    },

    onConnect(listener: RealtimeEventListener<void>): SocketUnsubscribe {
      return registerListener('connect', listener);
    },

    onConnectError(listener: RealtimeEventListener<Error>): SocketUnsubscribe {
      return registerListener('connect_error', listener);
    },
  };
}

export const realtimeSocketManager = createRealtimeSocketManager();
