import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/types/api.types';

import { amenitiesApi } from '../api/amenitiesApi';
import type { AmenityItem, AmenityScope } from '../types';
import { amenityKeys } from './amenityKeys';

export function useAmenitiesQuery(scope?: AmenityScope) {
  return useQuery<AmenityItem[], ApiError | Error>({
    queryKey: amenityKeys.list(scope),
    queryFn: ({ signal }) => amenitiesApi.list(scope, signal),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 30,
  });
}
