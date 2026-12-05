import { useQuery } from '@tanstack/react-query';

import { contractDetailApi } from '../api/contractDetailApi';
import { contractDetailKeys } from './contractDetailKeys';
import type { ContractDetail } from '../types';

export function useContractDetail(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery<ContractDetail, Error>({
    queryKey: contractDetailKeys.detail(trimmedId),
    queryFn: () => contractDetailApi.getContractDetail(trimmedId),
    enabled: Boolean(trimmedId),
    staleTime: 2 * 60 * 1000,
  });
}

export default useContractDetail;
