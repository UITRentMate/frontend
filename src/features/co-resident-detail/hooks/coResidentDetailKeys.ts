export const coResidentDetailKeys = {
  all: ['co-resident-detail'] as const,
  details: () => [...coResidentDetailKeys.all, 'detail'] as const,
  detail: (contractId: string, residentId: string, userId?: string) =>
    userId
      ? ([...coResidentDetailKeys.details(), contractId, residentId, userId] as const)
      : ([...coResidentDetailKeys.details(), contractId, residentId] as const),
};
