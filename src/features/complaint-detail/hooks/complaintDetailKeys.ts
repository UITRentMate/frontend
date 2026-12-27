/**
 * User-scoped TanStack Query keys for customer complaint details.
 */
export const complaintDetailKeys = {
  all: ['complaint-detail'] as const,
  user: (userId: string) => [...complaintDetailKeys.all, userId] as const,
  details: (userId: string) => [...complaintDetailKeys.user(userId), 'detail'] as const,
  detail: (userId: string, complaintId: string) =>
    [...complaintDetailKeys.details(userId), complaintId] as const,
};
