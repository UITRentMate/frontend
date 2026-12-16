export const contractDetailKeys = {
  all: ['contract-detail'] as const,
  details: () => [...contractDetailKeys.all, 'detail'] as const,
  detail: (contractId: string) => [...contractDetailKeys.details(), contractId] as const,
};

export default contractDetailKeys;
