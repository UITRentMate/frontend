import { useQuery } from '@tanstack/react-query';

import { contractConfirmationApi } from '../api/contractConfirmationApi';
import { contractConfirmationKeys } from './contractConfirmationKeys';

export function useContractConfirmation(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery({
    queryKey: contractConfirmationKeys.detail(trimmedId),
    queryFn: () => contractConfirmationApi.getContractForConfirmation(trimmedId),
    enabled: Boolean(trimmedId),
  });
}

export default useContractConfirmation;
