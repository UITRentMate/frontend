export const coResidentDetailKeys = {
  all: ['co-resident-detail'] as const,
  details: () => [...coResidentDetailKeys.all, 'detail'] as const,
  detail: (contractId: string, residentId: string) =>
    [...coResidentDetailKeys.details(), contractId, residentId] as const,
};
