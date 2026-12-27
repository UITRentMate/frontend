import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordDebtApi } from '../api/landlordDebtApi';
import type { LandlordDebtLedgerOverview } from '../types';
import { shouldRetryDebtQuery } from '../utils/helpers';
import { landlordDebtKeys } from './landlordDebtKeys';

export function useLandlordDebtOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery<LandlordDebtLedgerOverview, ApiError | Error>({
    queryKey: landlordDebtKeys.overview(userId),
    queryFn: async ({ signal }) => (await landlordDebtApi.getOverview(signal)).data,
    enabled: hasSession,
    retry: shouldRetryDebtQuery,
    staleTime: 1000 * 60 * 2,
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
