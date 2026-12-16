import type { RoommateGroupMode, RoommateListQueryParams } from '../types';

/** User-scoped TanStack Query keys for the roommate finder feature. */
export const roommateKeys = {
  all: ['roommates'] as const,
  user: (userId: string) => [...roommateKeys.all, userId] as const,
  profile: (userId: string) => [...roommateKeys.user(userId), 'profile'] as const,
  group: (userId: string, mode: RoommateGroupMode) => [...roommateKeys.user(userId), 'group', mode] as const,
  lists: (userId: string) => [...roommateKeys.user(userId), 'list'] as const,
  list: (userId: string, params: RoommateListQueryParams) =>
    [...roommateKeys.lists(userId), params] as const,
  details: (userId: string) => [...roommateKeys.user(userId), 'detail'] as const,
  detail: (userId: string, candidateId: string) =>
    [...roommateKeys.details(userId), candidateId] as const,
};
