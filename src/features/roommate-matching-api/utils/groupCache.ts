import { roommateMatchingKeys } from '../hooks/roommateMatchingKeys';

export interface GroupCacheClientLike {
  setQueryData: (queryKey: readonly unknown[], updater: unknown) => unknown;
  invalidateQueries: (filters: { queryKey: readonly unknown[] }) => unknown;
}

/**
 * Sets the cached active group to null immediately after leave/dissolve so mounted
 * observers re-render right away (unlike removeQueries, which destroys queries without
 * notifying active subscribers), while refreshing invitations and candidates.
 */
export function clearLeftOrDissolvedGroupCache(
  queryClient: GroupCacheClientLike,
  userId: string,
): void {
  queryClient.setQueryData(roommateMatchingKeys.myGroup(userId), null);
  void queryClient.invalidateQueries({
    queryKey: roommateMatchingKeys.invitationsRoot(userId),
  });
  void queryClient.invalidateQueries({
    queryKey: roommateMatchingKeys.candidatesRoot(userId),
  });
}
