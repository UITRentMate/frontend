export const landlordUtilitiesKeys = {
  all: ['landlord-utilities-invoices'] as const,
  overview: (userId?: string) =>
    [...landlordUtilitiesKeys.all, userId || 'anonymous', 'overview'] as const,
};
