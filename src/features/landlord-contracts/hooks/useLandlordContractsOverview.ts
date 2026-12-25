import { useEffect } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type {
  ContractDetailDTO,
  ContractLifecycleStatus,
  PaginatedContractsResponse,
} from '@/features/contracts-deposits/types';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { isValidUuid } from '@/utils/contractValidators';
import { tokenStorage } from '@/utils/tokenStorage';

import { shouldRetryLandlordContractsQuery } from '../utils/helpers';

export interface LiveLandlordContractsQueryInput {
  status?: ContractLifecycleStatus;
  search?: string;
  page: number;
  pageSize: number;
}

export function useLandlordContractsOverview(params: LiveLandlordContractsQueryInput) {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const normalizedParams = {
    status: params.status,
    search: params.search?.trim() || undefined,
    page: params.page,
    pageSize: Math.min(50, Math.max(1, params.pageSize)),
  };

  const query = useQuery<PaginatedContractsResponse, ApiError | Error>({
    queryKey: contractsDepositsKeys.list(userId, normalizedParams),
    queryFn: ({ signal }) => contractsDepositsApi.list(normalizedParams, signal),
    enabled: hasSession,
    placeholderData: keepPreviousData,
    retry: shouldRetryLandlordContractsQuery,
    staleTime: 30_000,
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

export function useLandlordContractDetailQuery(contractId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id || 'anonymous';
  const trimmedId = contractId?.trim() || '';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  return useQuery<ContractDetailDTO, ApiError | Error>({
    queryKey: contractsDepositsKeys.detail(userId, trimmedId),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(trimmedId, signal),
    enabled: hasSession && isValidUuid(trimmedId),
    retry: shouldRetryLandlordContractsQuery,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}
