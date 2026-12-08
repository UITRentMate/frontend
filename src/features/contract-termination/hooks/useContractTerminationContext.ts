import { useQuery } from '@tanstack/react-query';

import { contractTerminationApi } from '../api/contractTerminationApi';
import { contractTerminationKeys } from './contractTerminationKeys';
import type { ContractTerminationContext } from '../types';

export function useContractTerminationContext(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery<ContractTerminationContext, Error>({
    queryKey: contractTerminationKeys.detail(trimmedId),
    queryFn: () => contractTerminationApi.getTerminationContext(trimmedId),
    enabled: Boolean(trimmedId),
    staleTime: 2 * 60 * 1000,
  });
}

export default useContractTerminationContext;
