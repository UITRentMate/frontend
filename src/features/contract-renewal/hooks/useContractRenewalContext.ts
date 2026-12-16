import { useQuery } from '@tanstack/react-query';

import { contractRenewalApi } from '../api/contractRenewalApi';
import { contractRenewalKeys } from './contractRenewalKeys';
import type { ContractRenewalContext } from '../types';

export function useContractRenewalContext(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery<ContractRenewalContext, Error>({
    queryKey: contractRenewalKeys.detail(trimmedId),
    queryFn: () => contractRenewalApi.getContractRenewalContext(trimmedId),
    enabled: Boolean(trimmedId),
    staleTime: 2 * 60 * 1000,
  });
}

export default useContractRenewalContext;
