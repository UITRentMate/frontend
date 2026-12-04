import { useQuery } from '@tanstack/react-query';

import { contractRenewalApi } from '../api/contractRenewalApi';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useContractRenewalContext(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery({
    queryKey: contractRenewalKeys.detail(trimmedId),
    queryFn: () => contractRenewalApi.getContractRenewalContext(trimmedId),
    enabled: Boolean(trimmedId),
  });
}

export default useContractRenewalContext;
