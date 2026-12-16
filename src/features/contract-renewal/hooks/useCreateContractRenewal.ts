import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';

import { contractRenewalApi } from '../api/contractRenewalApi';
import type { ContractRenewalContext, CreateContractRenewalPayload } from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useCreateContractRenewal(contractId: string) {
  const queryClient = useQueryClient();
  const trimmedId = contractId.trim();

  return useMutation({
    mutationKey: contractRenewalKeys.create(),
    mutationFn: (payload: CreateContractRenewalPayload) =>
      contractRenewalApi.createContractRenewal(payload),
    onSuccess: (response, variables) => {
      const contractIds = new Set([trimmedId, variables.contractId.trim()].filter(Boolean));
      for (const id of contractIds) {
        queryClient.setQueryData<ContractRenewalContext>(
          contractRenewalKeys.detail(id),
          (prev) =>
            prev
              ? {
                  ...prev,
                  activeRenewal: {
                    id: response.renewalId,
                    status: response.status,
                    proposedEndDate: response.proposedEndDate,
                    estimatedDurationLabel: response.estimatedDurationLabel,
                    note: response.note ?? null,
                    submittedAt: response.submittedAt,
                  },
                }
              : prev
        );
      }
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useCreateContractRenewal;
