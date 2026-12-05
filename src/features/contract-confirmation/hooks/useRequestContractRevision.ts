import { useMutation, useQueryClient } from '@tanstack/react-query';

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
    onSuccess: (response) => {
      if (!trimmedId) return;
      queryClient.setQueryData<ContractConfirmationDetail>(
        contractConfirmationKeys.detail(trimmedId),
        (prev) => (prev ? { ...prev, status: response.nextStatus } : prev)
      );
    },
  });
}

export default useRequestContractRevision;
