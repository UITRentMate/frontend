import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';

import { contractConfirmationApi } from '../api/contractConfirmationApi';
import type { ContractConfirmationDetail, RequestContractRevisionPayload } from '../types';
import { contractConfirmationKeys } from './contractConfirmationKeys';

export function useRequestContractRevision(contractId: string) {
  const queryClient = useQueryClient();
  const trimmedId = contractId.trim();

  return useMutation({
    mutationKey: contractConfirmationKeys.requestRevision(),
    mutationFn: (payload: RequestContractRevisionPayload) =>
      contractConfirmationApi.requestContractRevision(payload),
    onSuccess: (response, variables) => {
      const contractIds = new Set([trimmedId, variables.contractId.trim()].filter(Boolean));
      for (const id of contractIds) {
        queryClient.setQueryData<ContractConfirmationDetail>(
          contractConfirmationKeys.detail(id),
          (prev) => (prev ? { ...prev, status: response.nextStatus } : prev)
        );
      }
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useRequestContractRevision;
