import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordContractsApi } from '../api/landlordContractsApi';
import type { LandlordContractsOverview } from '../types';
import { shouldRetryLandlordContractsQuery } from '../utils/helpers';
import { landlordContractsKeys } from './landlordContractsKeys';

export function useLandlordContractsOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery<LandlordContractsOverview, ApiError | Error>({
    queryKey: landlordContractsKeys.overview(userId),
    queryFn: async ({ signal }) => (await landlordContractsApi.getOverview(signal)).data,
    enabled: hasSession,
    retry: shouldRetryLandlordContractsQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const errorStatusCode = query.isError
    ? (query.error as Partial<ApiError> | null)?.statusCode
    : undefined;

  useEffect(() => {
    if (
      (errorStatusCode === 401 || (isAuthenticated && !hasToken)) &&
      !tokenStorage.getAccessToken()
    ) {
      logout();
    }
  }, [errorStatusCode, isAuthenticated, hasToken, logout]);

  return {
    query,
    userId,
    hasSession,
    errorStatusCode,
    logout,
  };
}
