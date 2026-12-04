import { useQuery } from '@tanstack/react-query';

import { contractTerminationApi } from '../api/contractTerminationApi';
import { contractTerminationKeys } from './contractTerminationKeys';

export function useContractTerminationContext(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery({
    queryKey: contractTerminationKeys.detail(trimmedId),
    queryFn: () => contractTerminationApi.getTerminationContext(trimmedId),
    enabled: Boolean(trimmedId),
  });
}

export default useContractTerminationContext;
