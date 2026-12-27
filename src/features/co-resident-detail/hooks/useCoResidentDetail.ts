import { useQuery } from '@tanstack/react-query';

import { coResidentDetailApi } from '../api/coResidentDetailApi';
import {
  isCoResidentAccessDeniedError,
  isCoResidentNotFoundError,
} from '../utils/validation';
import { coResidentDetailKeys } from './coResidentDetailKeys';
import type { CoResidentDetailOverview } from '../types';

export function useCoResidentDetail(contractId: string, residentId: string) {
  const cleanContractId = contractId.trim();
  const cleanResidentId = residentId.trim();

  return useQuery<CoResidentDetailOverview, Error>({
    queryKey: coResidentDetailKeys.detail(cleanContractId, cleanResidentId),
    queryFn: () => coResidentDetailApi.getCoResidentDetail(cleanContractId, cleanResidentId),
    enabled: Boolean(cleanContractId && cleanResidentId),
    retry: (failureCount, error) => {
      if (isCoResidentAccessDeniedError(error) || isCoResidentNotFoundError(error)) {
        return false;
      }
      return failureCount < 1;
    },
    staleTime: 2 * 60 * 1000,
  });
}
