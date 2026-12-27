import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';

import type {
  AcceptContractTermsPayload,
  AcceptContractTermsResponse,
} from '../types';
import { contractConfirmationKeys } from './contractConfirmationKeys';

export function useAcceptContractTerms(contractId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useMutation<AcceptContractTermsResponse, Error, AcceptContractTermsPayload>({
    mutationKey: contractConfirmationKeys.accept(),
    mutationFn: async (payload) => {
      const targetId = payload.contractId.trim() || trimmedId;
      const updated = await contractsDepositsApi.acceptTerms(targetId);
      const isZeroDeposit = updated.status === 'DEPOSIT_CONFIRMED';
      return {
        contractId: updated.id,
        contractCode: formatContractCode(updated.id),
        nextStatus: isZeroDeposit ? 'DEPOSIT_CONFIRMED' : 'AWAITING_DEPOSIT',
        acceptedAt: updated.acceptedAt ?? new Date().toISOString(),
        depositDeadlineHours: isZeroDeposit ? 0 : 72,
        message: isZeroDeposit
          ? 'Bạn đã chấp nhận điều khoản hợp đồng. Hợp đồng không yêu cầu đặt cọc nên đã chuyển thẳng sang trạng thái Đã xác nhận cọc, chờ chủ trọ lập biên bản bàn giao E0/W0 và kích hoạt.'
          : 'Bạn đã chấp nhận điều khoản hợp đồng. Vui lòng chuyển khoản đặt cọc và tải lên biên nhận trong thời hạn giữ chỗ (72 giờ).',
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

export default useAcceptContractTerms;
