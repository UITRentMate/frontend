export const adminPortalKeys = {
  all: ['admin-portal'] as const,
  user: (userId: string) => [...adminPortalKeys.all, userId] as const,
  overview: (userId: string) => [...adminPortalKeys.user(userId), 'overview'] as const,
};
