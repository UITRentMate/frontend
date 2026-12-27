import type { AmenityScope } from '../types';

export const amenityKeys = {
  all: ['amenities'] as const,
  list: (scope?: AmenityScope) => [...amenityKeys.all, scope ?? 'ALL'] as const,
};
