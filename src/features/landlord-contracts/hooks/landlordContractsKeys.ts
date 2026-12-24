export const landlordContractsKeys = {
  all: ['landlord-contracts'] as const,
  overview: (userId?: string) =>
    [...landlordContractsKeys.all, userId || 'anonymous', 'overview'] as const,
  detail: (userId: string | undefined, contractId: string) =>
    [...landlordContractsKeys.all, userId || 'anonymous', 'detail', contractId] as const,
};
