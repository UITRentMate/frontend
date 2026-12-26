export const ownerDashboardKeys = {
  all: ['ownerDashboard'] as const,
  user: (userId: string) => [...ownerDashboardKeys.all, userId] as const,
  overview: (userId: string, propertyId?: string | null) =>
    [...ownerDashboardKeys.user(userId), 'overview', propertyId ?? 'all'] as const,
};
