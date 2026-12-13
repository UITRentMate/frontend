import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { roommatesApi } from '../api/roommatesApi';
import {
  normalizeRoommateQueryParams,
  shouldRetryRoommatesQuery,
} from '../utils/validation';
import { roommateKeys } from './roommateKeys';
import type { RoommateListQueryParams, RoommateListResponse } from '../types';

/**
 * Queries compatible roommate candidates and the signed-in user's roommate profile status.
 */
export function useRoommates(params: RoommateListQueryParams) {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasSession = Boolean(isAuthenticated && user?.id);

  const lifestyleKey = params.lifestyles?.join(',') ?? '';
  const normalizedParams = useMemo(
    () => normalizeRoommateQueryParams(params),
    [
      params.page,
      params.limit,
      params.search,
      params.gender,
      params.maxBudget,
      params.area,
      lifestyleKey,
      params.sort,
      params.scenario,
    ]
  );

  const query = useQuery<RoommateListResponse, ApiError | Error>({
    queryKey: roommateKeys.list(userId, normalizedParams),
    queryFn: ({ signal }) => roommatesApi.getRoommates(normalizedParams, userId, signal),
    enabled: hasSession,
    retry: shouldRetryRoommatesQuery,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey?.[1] === userId ? previousData : undefined,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    if (!query.isError) return;
    const statusCode = (query.error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [query.isError, query.error, logout]);

  return query;
}
