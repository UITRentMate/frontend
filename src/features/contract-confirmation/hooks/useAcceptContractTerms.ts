import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractConfirmationApi } from '../api/contractConfirmationApi';
import type { AcceptContractTermsPayload, ContractConfirmationDetail } from '../types';
import { contractConfirmationKeys } from './contractConfirmationKeys';

export function useAcceptContractTerms(contractId: string) {
  const queryClient = useQueryClient();
  const trimmedId = contractId.trim();

  return useMutation({
    mutationKey: contractConfirmationKeys.accept(),
    mutationFn: (payload: AcceptContractTermsPayload) =>
      contractConfirmationApi.acceptContractTerms(payload),
    onSuccess: (response) => {
      if (!trimmedId) return;
      queryClient.setQueryData<ContractConfirmationDetail>(
        contractConfirmationKeys.detail(trimmedId),
        (prev) => (prev ? { ...prev, status: response.nextStatus } : prev)
      );
    },
  });
}

export default useAcceptContractTerms;
