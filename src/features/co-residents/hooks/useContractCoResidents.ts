import { useQuery } from '@tanstack/react-query';

import { coResidentsApi } from '../api/coResidentsApi';
import { coResidentsKeys } from './coResidentsKeys';
import type { ContractCoResidentsOverview } from '../types';

export function useContractCoResidents(contractId: string) {
  const cleanId = contractId.trim();

  return useQuery<ContractCoResidentsOverview, Error>({
    queryKey: coResidentsKeys.byContract(cleanId),
    queryFn: () => coResidentsApi.getCoResidentsByContract(cleanId),
    enabled: Boolean(cleanId),
    staleTime: 2 * 60 * 1000,
  });
}
