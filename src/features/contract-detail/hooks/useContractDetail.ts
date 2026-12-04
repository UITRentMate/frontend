import { useQuery } from '@tanstack/react-query';

import { contractDetailApi } from '../api/contractDetailApi';
import { contractDetailKeys } from './contractDetailKeys';

export function useContractDetail(contractId: string) {
  const trimmedId = contractId.trim();

  return useQuery({
    queryKey: contractDetailKeys.detail(trimmedId),
    queryFn: () => contractDetailApi.getContractDetail(trimmedId),
    enabled: Boolean(trimmedId),
  });
}

export default useContractDetail;
