import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractTerminationApi } from '../api/contractTerminationApi';
import type { ContractTerminationContext, CreateTerminationNoticePayload } from '../types';
import { contractTerminationKeys } from './contractTerminationKeys';

export function useCreateTerminationNotice(contractId: string) {
  const queryClient = useQueryClient();
  const trimmedId = contractId.trim();

  return useMutation({
    mutationKey: contractTerminationKeys.createNotice(),
    mutationFn: (payload: CreateTerminationNoticePayload) =>
      contractTerminationApi.createTerminationNotice(payload),
    onSuccess: (response, variables) => {
      const contractIds = new Set([trimmedId, variables.contractId.trim()].filter(Boolean));
      for (const id of contractIds) {
        queryClient.setQueryData<ContractTerminationContext>(
          contractTerminationKeys.detail(id),
          (prev) =>
            prev
              ? {
                  ...prev,
                  activeNotice: {
                    id: response.noticeId,
                    status: response.status,
                    plannedMoveout: response.plannedMoveout,
                    reasonLabel: response.reasonLabel,
                    note: response.note,
                    isShortNotice: response.isShortNotice,
                    submittedAt: response.submittedAt,
                  },
                }
              : prev
        );
      }
    },
  });
}

export default useCreateTerminationNotice;
