import { useQuery } from '@tanstack/react-query';

import { contractConfirmationApi } from '../api/contractConfirmationApi';
import { contractConfirmationKeys } from './contractConfirmationKeys';
import type { ContractConfirmationDetail } from '../types';

export function useContractConfirmation(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery<ContractConfirmationDetail, Error>({
    queryKey: contractConfirmationKeys.detail(trimmedId),
    queryFn: () => contractConfirmationApi.getContractForConfirmation(trimmedId),
    enabled: Boolean(trimmedId),
    staleTime: 2 * 60 * 1000,
  });
}

export default useContractConfirmation;
