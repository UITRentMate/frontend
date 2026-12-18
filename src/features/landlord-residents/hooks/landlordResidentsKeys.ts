export const landlordResidentsKeys = {
  all: ['landlord-residents'] as const,
  overview: (userId?: string) =>
    [...landlordResidentsKeys.all, userId || 'anonymous', 'overview'] as const,
  detail: (userId: string | undefined, residentId: string) =>
    [...landlordResidentsKeys.all, userId || 'anonymous', 'detail', residentId] as const,
};
