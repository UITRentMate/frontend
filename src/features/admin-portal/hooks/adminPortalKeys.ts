export const adminPortalKeys = {
  all: ['admin-portal'] as const,
  user: (userId: string) => [...adminPortalKeys.all, userId] as const,
  overview: (userId: string) => [...adminPortalKeys.user(userId), 'overview'] as const,
  users: (adminId: string) => [...adminPortalKeys.user(adminId), 'users'] as const,
  userDetail: (adminId: string, targetUserId: string) =>
    [...adminPortalKeys.users(adminId), targetUserId] as const,
};
