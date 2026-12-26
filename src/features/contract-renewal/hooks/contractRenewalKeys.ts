export const contractRenewalKeys = {
  all: ['contract-renewal'] as const,
  details: () => [...contractRenewalKeys.all, 'detail'] as const,
  detail: (contractId: string, userId?: string) =>
    userId
      ? ([...contractRenewalKeys.details(), contractId, userId] as const)
      : ([...contractRenewalKeys.details(), contractId] as const),
  mutations: () => [...contractRenewalKeys.all, 'mutation'] as const,
  create: () => [...contractRenewalKeys.mutations(), 'create'] as const,
  cancel: () => [...contractRenewalKeys.mutations(), 'cancel'] as const,
};

export default contractRenewalKeys;
