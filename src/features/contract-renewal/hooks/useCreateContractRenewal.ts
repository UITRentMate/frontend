import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractRenewalKeys as sharedRenewalKeys } from '@/features/contract-renewals/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  dmyToIsoDate,
  isoDateToDmy,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';

import type { CreateContractRenewalPayload, CreateContractRenewalResponse } from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useCreateContractRenewal(contractId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useMutation<CreateContractRenewalResponse, Error, CreateContractRenewalPayload>({
    mutationKey: contractRenewalKeys.create(),
    mutationFn: async (payload) => {
      const targetId = payload.contractId.trim() || trimmedId;
      const isoEndDate = dmyToIsoDate(payload.proposedEndDate) ?? payload.proposedEndDate.trim();
      const created = await contractRenewalsApi.create(targetId, {
        proposedEndDate: isoEndDate,
        note: payload.note?.trim() || undefined,
      });
      return {
        renewalId: created.id,
        contractId: created.contractId,
        contractCode: formatContractCode(created.contractId),
        status: 'PENDING',
        proposedEndDate: isoDateToDmy(created.proposedEndDate),
        estimatedDurationLabel: `Đến ngày ${isoDateToDmy(created.proposedEndDate)}`,
        note: created.note,
        submittedAt: new Date(created.createdAt).toLocaleString('vi-VN'),
        message: 'Đã gửi đề xuất gia hạn hợp đồng tới chủ trọ.',
      };
    },
    onSuccess: (_response, variables) => {
      const targetId = variables.contractId.trim() || trimmedId;
      void queryClient.invalidateQueries({ queryKey: contractRenewalKeys.detail(targetId) });
      void queryClient.invalidateQueries({ queryKey: sharedRenewalKeys.list(userId, targetId) });
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, targetId) });
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) });
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
    },
  });
}

export default useCreateContractRenewal;
