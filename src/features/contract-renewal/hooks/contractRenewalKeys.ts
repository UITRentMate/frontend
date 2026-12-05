export const contractRenewalKeys = {
  all: ['contract-renewal'] as const,
  details: () => [...contractRenewalKeys.all, 'detail'] as const,
  detail: (contractId: string) => [...contractRenewalKeys.details(), contractId] as const,
  mutations: () => [...contractRenewalKeys.all, 'mutation'] as const,
  create: () => [...contractRenewalKeys.mutations(), 'create'] as const,
  cancel: () => [...contractRenewalKeys.mutations(), 'cancel'] as const,
};

export default contractRenewalKeys;
