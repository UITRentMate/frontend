export const landlordDebtKeys = {
  all: ['landlord-debt-ledger'] as const,
  overview: (userId: string) => [...landlordDebtKeys.all, userId, 'overview'] as const,
};
