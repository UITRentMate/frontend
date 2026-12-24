export const adminPortalKeys = {
  all: ['admin-portal'] as const,
  user: (userId: string) => [...adminPortalKeys.all, userId] as const,
  overview: (userId: string) => [...adminPortalKeys.user(userId), 'overview'] as const,
  users: (adminId: string) => [...adminPortalKeys.user(adminId), 'users'] as const,
  userDetail: (adminId: string, targetUserId: string) =>
    [...adminPortalKeys.users(adminId), targetUserId] as const,
  listings: (adminId: string) => [...adminPortalKeys.user(adminId), 'listings'] as const,
  listingDetail: (adminId: string, listingId: string) =>
    [...adminPortalKeys.listings(adminId), listingId] as const,
  complaints: (adminId: string) => [...adminPortalKeys.user(adminId), 'complaints'] as const,
  complaintDetail: (adminId: string, complaintId: string) =>
    [...adminPortalKeys.complaints(adminId), complaintId] as const,
  auditLogs: (adminId: string) => [...adminPortalKeys.user(adminId), 'audit-logs'] as const,
  auditActor: (adminId: string, actorId: string) =>
    [...adminPortalKeys.auditLogs(adminId), 'actor', actorId] as const,
};
