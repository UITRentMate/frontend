import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordAppointmentsApi } from '../api/landlordAppointmentsApi';
import type { LandlordAppointmentsOverview } from '../types';
import { shouldRetryLandlordAppointmentsQuery } from '../utils/helpers';
import { landlordAppointmentsKeys } from './landlordAppointmentsKeys';

export function useLandlordAppointmentsOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery<LandlordAppointmentsOverview, ApiError | Error>({
    queryKey: landlordAppointmentsKeys.overview(userId),
    queryFn: async ({ signal }) => (await landlordAppointmentsApi.getOverview(signal)).data,
    enabled: hasSession,
    retry: shouldRetryLandlordAppointmentsQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const errorStatusCode = query.isError
    ? (query.error as Partial<ApiError> | null)?.statusCode
    : undefined;

  useEffect(() => {
    if ((errorStatusCode === 401 || (isAuthenticated && !hasToken)) && !tokenStorage.getAccessToken()) {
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