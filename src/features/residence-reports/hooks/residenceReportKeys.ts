import type { ResidenceReportFilterInput } from '../types';

export const residenceReportKeys = {
  all: ['residence-reports'] as const,
  user: (userId: string) => [...residenceReportKeys.all, userId] as const,
  preview: (
    userId: string,
    propertyId: string,
    filters?: ResidenceReportFilterInput,
  ) =>
    [
      ...residenceReportKeys.user(userId),
      'preview',
      propertyId,
      filters ?? {},
    ] as const,
};
