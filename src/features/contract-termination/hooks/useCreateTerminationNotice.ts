import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractRenewalKeys } from '@/features/contract-renewal/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  dmyToIsoDate,
  isoDateToDmy,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import { terminationLiquidationKeys } from '@/features/termination-liquidation/hooks/terminationLiquidationKeys';
import { useAuth } from '@/hooks/useAuth';

import type {
  CreateTerminationNoticePayload,
  CreateTerminationNoticeResponse,
} from '../types';
import { contractTerminationKeys } from './contractTerminationKeys';

export function useCreateTerminationNotice(contractId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useMutation<CreateTerminationNoticeResponse, Error, CreateTerminationNoticePayload>({
    mutationKey: contractTerminationKeys.createNotice(),
    mutationFn: async (payload) => {
      const targetId = payload.contractId.trim() || trimmedId;
      const isoDate = dmyToIsoDate(payload.plannedMoveout) ?? payload.plannedMoveout.trim();
      const combinedReason = [payload.reasonLabel, payload.note?.trim()]
        .filter(Boolean)
        .join(' — ');
      const created = await terminationLiquidationApi.createNotice(targetId, {
        plannedMoveout: isoDate,
        ...(combinedReason ? { reason: combinedReason.slice(0, 1000) } : {}),
      });
      return {
        noticeId: created.id,
        contractId: created.contractId,
        contractCode: formatContractCode(created.contractId),
        status: 'PENDING',
        plannedMoveout: isoDateToDmy(created.plannedMoveout),
        reasonLabel: created.reason,
        note: created.reason,
        isShortNotice: created.isShortNotice,
        submittedAt: new Date(created.createdAt).toLocaleString('vi-VN'),
        message: 'Đã gửi thông báo trả phòng tới chủ trọ.',
      };
    },
    onSuccess: (_response, variables) => {
      const targetId = variables.contractId.trim() || trimmedId;
      void queryClient.invalidateQueries({ queryKey: contractTerminationKeys.detail(targetId) });
      void queryClient.invalidateQueries({
        queryKey: terminationLiquidationKeys.notices(userId, targetId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.detail(userId, targetId),
      });
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) });
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractDetailKeys.all });
      void queryClient.invalidateQueries({ queryKey: contractRenewalKeys.all });
    },
  });
}

export default useCreateTerminationNotice;
