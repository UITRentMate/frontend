import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';

import { contractRenewalApi } from '../api/contractRenewalApi';
import type { CancelContractRenewalPayload, ContractRenewalContext } from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useCancelContractRenewal(contractId: string) {
  const queryClient = useQueryClient();
  const trimmedId = contractId.trim();

  return useMutation({
    mutationKey: contractRenewalKeys.cancel(),
    mutationFn: (payload: CancelContractRenewalPayload) =>
      contractRenewalApi.cancelContractRenewal(payload),
    onSuccess: (_, variables) => {
      const contractIds = new Set([trimmedId, variables.contractId.trim()].filter(Boolean));
      for (const id of contractIds) {
        queryClient.setQueryData<ContractRenewalContext>(
          contractRenewalKeys.detail(id),
          (prev) => (prev ? { ...prev, activeRenewal: null } : prev)
        );
      }
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useCancelContractRenewal;
