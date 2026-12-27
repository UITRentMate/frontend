export const coResidentsKeys = {
  all: ['co-residents'] as const,
  lists: () => [...coResidentsKeys.all, 'list'] as const,
  byContract: (contractId: string) => [...coResidentsKeys.lists(), contractId] as const,
};
