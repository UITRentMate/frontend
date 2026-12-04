import { useMutation, useQueryClient } from '@tanstack/react-query';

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
    onSuccess: () => {
      if (!trimmedId) return;
      queryClient.setQueryData<ContractRenewalContext>(
        contractRenewalKeys.detail(trimmedId),
        (prev) => (prev ? { ...prev, activeRenewal: null } : prev)
      );
    },
  });
}

export default useCancelContractRenewal;
