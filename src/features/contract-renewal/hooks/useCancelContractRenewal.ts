import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractRenewalKeys as sharedRenewalKeys } from '@/features/contract-renewals/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';

import type { CancelContractRenewalPayload, CancelContractRenewalResponse } from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useCancelContractRenewal(contractId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useMutation<CancelContractRenewalResponse, Error, CancelContractRenewalPayload>({
    mutationKey: contractRenewalKeys.cancel(),
    mutationFn: async (payload) => {
      const targetId = payload.contractId.trim() || trimmedId;
      const cancelled = await contractRenewalsApi.cancel(targetId, payload.renewalId);
      return {
        renewalId: cancelled.id,
        contractId: cancelled.contractId,
        status: 'CANCELLED',
        cancelledAt: new Date().toISOString(),
        message: 'Đã hủy đề xuất gia hạn hợp đồng.',
      };
    },
    onSuccess: (_response, variables) => {
      const targetId = variables.contractId.trim() || trimmedId;
      void queryClient.invalidateQueries({ queryKey: contractRenewalKeys.detail(targetId) });
      void queryClient.invalidateQueries({ queryKey: sharedRenewalKeys.list(userId, targetId) });
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, targetId) });
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useCancelContractRenewal;
