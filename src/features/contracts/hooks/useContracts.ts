import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { contractsApi } from '../api/contractsApi';
import { contractKeys } from './contractKeys';
import {
  CONTRACTS_PAGE_SIZE,
  isValidContractStatusFilter,
  normalizeContractSearch,
} from '../utils/validation';
import type { ContractListQueryParams, ContractListResponse } from '../types';

export function useContracts(params: ContractListQueryParams) {
  const normalizedParams: ContractListQueryParams = {
    page: params.page && params.page > 0 ? params.page : 1,
    limit: params.limit && params.limit > 0 ? params.limit : CONTRACTS_PAGE_SIZE,
    status: isValidContractStatusFilter(params.status) ? params.status : 'ALL',
    search: normalizeContractSearch(params.search || ''),
  };

  return useQuery<ContractListResponse, Error>({
    queryKey: contractKeys.list(normalizedParams),
    queryFn: () => contractsApi.getContracts(normalizedParams),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export default useContracts;
