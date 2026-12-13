import type { MessageListQueryParams } from '@/types/message.types';

/** User-scoped TanStack Query keys for message threads and summary queries. */
export const messageKeys = {
  all: ['messages'] as const,
  user: (userId: string) => [...messageKeys.all, userId] as const,
  lists: (userId: string) => [...messageKeys.user(userId), 'list'] as const,
  list: (userId: string, params: MessageListQueryParams) =>
    [...messageKeys.lists(userId), params] as const,
  detail: (userId: string, id: string) => [...messageKeys.user(userId), 'detail', id] as const,
  send: (userId: string, id: string) => [...messageKeys.detail(userId, id), 'send'] as const,
  searchSummaries: (userId: string) => [...messageKeys.user(userId), 'search-summary'] as const,
  searchSummary: (userId: string, search: string) =>
    [...messageKeys.searchSummaries(userId), search] as const,
  unreadSummary: (userId: string) =>
    [...messageKeys.user(userId), 'unread-summary'] as const,
};
