import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordIncidentsApi } from '../api/landlordIncidentsApi';
import { shouldRetryIncidentQuery } from '../utils/helpers';
import { landlordIncidentsKeys } from './landlordIncidentsKeys';

function getHttpStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const maybe = error as { statusCode?: number; response?: { status?: number } };
  return maybe.statusCode ?? maybe.response?.status;
}

export function useLandlordIncidentsOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery({
    queryKey: landlordIncidentsKeys.overview(userId),
    queryFn: ({ signal }) => landlordIncidentsApi.getOverview(signal),
    enabled: hasSession,
    staleTime: 60_000,
    retry: (failureCount, error) => shouldRetryIncidentQuery(failureCount, error),
  });

  useEffect(() => {
    const statusCode = getHttpStatusCode(query.error);
    if ((statusCode === 401 || (isAuthenticated && !hasToken)) && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [hasToken, isAuthenticated, logout, query.error]);

  return {
    overview: query.data?.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
