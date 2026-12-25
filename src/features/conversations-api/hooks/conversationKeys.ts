import type { ConversationListParams, MessageHistoryParams } from '../types';

export const conversationKeys = {
  all: ['conversations-api'] as const,
  user: (userId: string) => [...conversationKeys.all, userId] as const,
  listRoot: (userId: string) => [...conversationKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: ConversationListParams) =>
    [...conversationKeys.listRoot(userId), params ?? {}] as const,
  detailRoot: (userId: string, conversationId: string) =>
    [...conversationKeys.user(userId), 'detail', conversationId] as const,
  detail: (userId: string, conversationId: string, params?: MessageHistoryParams) =>
    [...conversationKeys.detailRoot(userId, conversationId), params ?? {}] as const,
  messages: (userId: string, conversationId: string, params?: MessageHistoryParams) =>
    [...conversationKeys.detailRoot(userId, conversationId), 'messages', params ?? {}] as const,
};
