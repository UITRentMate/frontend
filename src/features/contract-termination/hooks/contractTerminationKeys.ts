export const contractTerminationKeys = {
  all: ['contract-termination'] as const,
  details: () => [...contractTerminationKeys.all, 'detail'] as const,
  detail: (contractId: string) => [...contractTerminationKeys.details(), contractId] as const,
  bundle: (contractId: string, userId: string) =>
    [...contractTerminationKeys.detail(contractId), 'bundle', userId] as const,
  mutations: () => [...contractTerminationKeys.all, 'mutation'] as const,
  createNotice: () => [...contractTerminationKeys.mutations(), 'create-notice'] as const,
};

export default contractTerminationKeys;
