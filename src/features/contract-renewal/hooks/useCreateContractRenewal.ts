import { useMutation, useQueryClient } from '@tanstack/react-query';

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
                    note: response.note,
                    submittedAt: response.submittedAt,
                  },
                }
              : prev
        );
      }
    },
  });
}

export default useCreateContractRenewal;
