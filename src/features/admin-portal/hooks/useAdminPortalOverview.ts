import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { tokenStorage } from '@/utils/tokenStorage';

import { adminPortalApi } from '../api/adminPortalApi';
import { shouldRetryAdminQuery } from '../utils/helpers';
import { adminPortalKeys } from './adminPortalKeys';

function getHttpStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const maybe = error as { statusCode?: number; response?: { status?: number } };
  return maybe.statusCode ?? maybe.response?.status;
}

export function useAdminPortalOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery({
    queryKey: adminPortalKeys.overview(userId),
    queryFn: ({ signal }) => adminPortalApi.getOverview(signal),
    enabled: hasSession,
    staleTime: 60_000,
    retry: (failureCount, error) => shouldRetryAdminQuery(failureCount, error),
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
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
