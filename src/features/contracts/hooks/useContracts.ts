import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { mapContractDtoToListItem } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { useAuth } from '@/hooks/useAuth';

import { contractKeys } from './contractKeys';
import {
  CONTRACTS_PAGE_SIZE,
  isValidContractStatusFilter,
  normalizeContractSearch,
} from '../utils/validation';
import type { ContractListQueryParams, ContractListResponse } from '../types';

export function useContracts(params: ContractListQueryParams) {
  const { user, isAuthenticated } = useAuth();
  const normalizedParams: ContractListQueryParams = {
    page: params.page && params.page > 0 ? params.page : 1,
    limit: Math.min(50, params.limit && params.limit > 0 ? params.limit : CONTRACTS_PAGE_SIZE),
    status: isValidContractStatusFilter(params.status) ? params.status : 'ALL',
    search: normalizeContractSearch(params.search || ''),
  };

  return useQuery<ContractListResponse, Error>({
    queryKey: [...contractKeys.list(normalizedParams), user?.id ?? 'anonymous'],
    queryFn: async ({ signal }) => {
      const response = await contractsDepositsApi.list(
        {
          page: normalizedParams.page,
          pageSize: normalizedParams.limit,
          status:
            normalizedParams.status && normalizedParams.status !== 'ALL'
              ? normalizedParams.status
              : undefined,
          search: normalizedParams.search || undefined,
        },
        signal,
      );
      return {
        items: response.items.map((dto) =>
          mapContractDtoToListItem(dto, user?.id, user?.role),
        ),
        page: response.page,
        limit: response.pageSize,
        total: response.totalItems,
      };
    },
    enabled: isAuthenticated && (user?.role === 'tenant' || user?.role === 'landlord'),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export default useContracts;
