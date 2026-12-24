export const landlordIncidentsKeys = {
  all: ['landlord-incidents'] as const,
  user: (userId: string) => [...landlordIncidentsKeys.all, userId] as const,
  overview: (userId: string) => [...landlordIncidentsKeys.user(userId), 'overview'] as const,
};
