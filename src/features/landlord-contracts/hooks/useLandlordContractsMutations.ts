import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ownerDashboardKeys } from '@/features/ownerDashboard/hooks/ownerDashboardKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordContractsApi } from '../api/landlordContractsApi';
import type {
  CreateOrUpdateContractInput,
  HandoverContractInput,
  LandlordContractMutationAction,
  LandlordContractsOverview,
  RenewalContractInput,
  SettleDepositInput,
  UnilateralTerminateInput,
} from '../types';
import { landlordContractsKeys } from './landlordContractsKeys';

interface UseLandlordContractsMutationsOptions {
  userId: string;
  logout: () => void;
  onSuccessNotice: (message: string) => void;
  onModalError: (message: string) => void;
  onCloseModal: () => void;
}

function extractMutationErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể xử lý thao tác hợp đồng. Vui lòng thử lại.';
}

export function useLandlordContractsMutations({
  userId,
  logout,
  onSuccessNotice,
  onModalError,
  onCloseModal,
}: UseLandlordContractsMutationsOptions) {
  const queryClient = useQueryClient();
  const [pendingActionsByTarget, setPendingActionsByTarget] = useState<
    Record<string, LandlordContractMutationAction>
  >({});

  const markTargetPending = (targetId: string, action: LandlordContractMutationAction) => {
    setPendingActionsByTarget((prev) => ({ ...prev, [targetId]: action }));
  };

  const clearTargetPending = (targetId: string) => {
    setPendingActionsByTarget((prev) => {
      if (!(targetId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  };

  const applySuccess = (
    data: LandlordContractsOverview,
    message: string,
    closeAfter = true,
  ) => {
    queryClient.setQueryData(landlordContractsKeys.overview(userId), data);
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.all });
    onSuccessNotice(message);
    if (closeAfter) {
      onCloseModal();
    }
  };

  const handleFailure = (error: unknown) => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    onModalError(extractMutationErrorMessage(error));
  };

  const createOrSaveContractMutation = useMutation({
    mutationFn: async (params: {
      contractId?: string;
      input: CreateOrUpdateContractInput;
      mode: 'draft' | 'sign';
    }) => {
      if (!params.contractId) {
        return landlordContractsApi.createContract(params.input, {
          asDraft: params.mode === 'draft',
        });
      }
      if (params.mode === 'draft') {
        return landlordContractsApi.saveContractDraft(params.contractId, params.input);
      }
      return landlordContractsApi.signAndSendContract(params.contractId, params.input);
    },
    onMutate: ({ contractId, mode }) => {
      markTargetPending(contractId || 'new-contract', mode === 'draft' ? 'save-draft' : 'sign-contract');
    },
    onSuccess: (response, { mode }) => {
      applySuccess(
        response.data,
        mode === 'draft'
          ? 'Đã lưu bản thảo hợp đồng điện tử.'
          : 'Đã ký số & gửi hợp đồng cho người thuê duyệt.',
      );
    },
    onError: handleFailure,
    onSettled: (_data, _err, { contractId }) => {
      clearTargetPending(contractId || 'new-contract');
    },
  });

  const saveRenewalDraftMutation = useMutation({
    mutationFn: (input: RenewalContractInput) => landlordContractsApi.saveRenewalDraft(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'save-renewal-draft');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã lưu bản thảo đề xuất gia hạn.', false);
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const submitRenewalMutation = useMutation({
    mutationFn: (input: RenewalContractInput) => landlordContractsApi.submitRenewal(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'submit-renewal');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã gửi đề xuất gia hạn hợp đồng tới người thuê.');
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const saveHandoverDraftMutation = useMutation({
    mutationFn: (input: HandoverContractInput) => landlordContractsApi.saveHandoverDraft(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'save-handover-draft');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã lưu nháp biên bản kiểm tra bàn giao.', false);
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const completeHandoverMutation = useMutation({
    mutationFn: (input: HandoverContractInput) => landlordContractsApi.completeHandover(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'complete-handover');
    },
    onSuccess: (response) => {
      applySuccess(
        response.data,
        'Đã hoàn tất bàn giao phòng & kết chuyển số liệu sang quyết toán cọc.',
      );
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const saveSettlementDraftMutation = useMutation({
    mutationFn: (input: SettleDepositInput) => landlordContractsApi.saveSettlementDraft(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'save-settlement-draft');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã lưu bản thảo hóa đơn quyết toán cọc.', false);
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const completeSettlementMutation = useMutation({
    mutationFn: (input: SettleDepositInput) => landlordContractsApi.completeSettlement(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'complete-settlement');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã hoàn tất thanh lý hợp đồng & quyết toán tiền cọc.');
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const unilateralTerminateMutation = useMutation({
    mutationFn: (input: UnilateralTerminateInput) =>
      landlordContractsApi.unilateralTerminate(input),
    onMutate: (input) => {
      markTargetPending(input.contractId, 'unilateral-terminate');
    },
    onSuccess: (response) => {
      applySuccess(response.data, 'Đã kích hoạt đơn phương thanh lý & cấn trừ cọc theo Điều 5.');
    },
    onError: handleFailure,
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.contractId);
    },
  });

  const isAnyPending =
    createOrSaveContractMutation.isPending ||
    saveRenewalDraftMutation.isPending ||
    submitRenewalMutation.isPending ||
    saveHandoverDraftMutation.isPending ||
    completeHandoverMutation.isPending ||
    saveSettlementDraftMutation.isPending ||
    completeSettlementMutation.isPending ||
    unilateralTerminateMutation.isPending;

  return {
    pendingActionsByTarget,
    isAnyPending,
    saveOrSignContract: createOrSaveContractMutation.mutate,
    saveRenewalDraft: saveRenewalDraftMutation.mutate,
    submitRenewal: submitRenewalMutation.mutate,
    saveHandoverDraft: saveHandoverDraftMutation.mutate,
    completeHandover: completeHandoverMutation.mutate,
    saveSettlementDraft: saveSettlementDraftMutation.mutate,
    completeSettlement: completeSettlementMutation.mutate,
    unilateralTerminate: unilateralTerminateMutation.mutate,
  };
}
