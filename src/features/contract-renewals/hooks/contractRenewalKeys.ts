export const contractRenewalKeys = {
  all: ['contract-renewals'] as const,
  user: (userId: string) => [...contractRenewalKeys.all, userId] as const,
  list: (userId: string, contractId: string) =>
    [...contractRenewalKeys.user(userId), 'list', contractId] as const,
};
