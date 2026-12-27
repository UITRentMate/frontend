export const contractConfirmationKeys = {
  all: ['contract-confirmation'] as const,
  details: () => [...contractConfirmationKeys.all, 'detail'] as const,
  detail: (contractId: string, userId?: string) =>
    userId
      ? ([...contractConfirmationKeys.details(), contractId, userId] as const)
      : ([...contractConfirmationKeys.details(), contractId] as const),
  mutations: () => [...contractConfirmationKeys.all, 'mutation'] as const,
  accept: () => [...contractConfirmationKeys.mutations(), 'accept'] as const,
  requestRevision: () => [...contractConfirmationKeys.mutations(), 'request-revision'] as const,
};

export default contractConfirmationKeys;
