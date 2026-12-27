import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';

import type {
  RequestContractRevisionPayload,
  RequestContractRevisionResponse,
} from '../types';
import { contractConfirmationKeys } from './contractConfirmationKeys';

export function useRequestContractRevision(contractId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useMutation<RequestContractRevisionResponse, Error, RequestContractRevisionPayload>({
    mutationKey: contractConfirmationKeys.requestRevision(),
    mutationFn: async (payload) => {
      const targetId = payload.contractId.trim() || trimmedId;
      const updated = await contractsDepositsApi.requestRevision(targetId, {
        note: payload.note,
      });
      return {
        contractId: updated.id,
        contractCode: formatContractCode(updated.id),
        nextStatus: 'DRAFT',
        submittedNote: payload.note.trim(),
        requestedAt: new Date().toISOString(),
        message: 'Đã gửi yêu cầu chỉnh sửa hợp đồng nháp tới chủ trọ.',
      };
    },
    onSuccess: (_response, variables) => {
      const targetId = variables.contractId.trim() || trimmedId;
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) });
      if (targetId) {
        void queryClient.invalidateQueries({
          queryKey: contractsDepositsKeys.detail(userId, targetId),
        });
      }
      void queryClient.invalidateQueries({ queryKey: contractConfirmationKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useRequestContractRevision;
