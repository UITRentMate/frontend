import type { ComplaintListQueryParams } from '../types';

export const complaintKeys = {
  all: ['complaints'] as const,
  user: (userId: string) => [...complaintKeys.all, userId] as const,
  lists: (userId: string) => [...complaintKeys.user(userId), 'list'] as const,
  list: (userId: string, params: ComplaintListQueryParams) =>
    [...complaintKeys.lists(userId), params] as const,
  highlightSummary: (userId: string) =>
    [...complaintKeys.user(userId), 'highlight-summary'] as const,
};
