import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type {
  RecordContractHandoverPayload,
  UpdateContractDraftRequest,
} from '@/features/contracts-deposits/types';
import { landlordAppointmentsKeys } from '@/features/landlord-appointments/hooks/landlordAppointmentsKeys';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordContractsKeys } from './landlordContractsKeys';

interface UseLandlordContractsMutationsOptions {
  userId: string;
  logout: () => void;
  onSuccessNotice: (message: string) => void;
  onModalError: (message: string) => void;
  onCloseHandover?: () => void;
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
  onCloseHandover,
}: UseLandlordContractsMutationsOptions) {
  const queryClient = useQueryClient();
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const invalidateAll = async (contractId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
      ...(contractId
        ? [
            queryClient.invalidateQueries({
              queryKey: contractsDepositsKeys.detail(userId, contractId),
            }),
          ]
        : []),
      queryClient.invalidateQueries({ queryKey: landlordContractsKeys.overview(userId) }),
      queryClient.invalidateQueries({ queryKey: landlordAppointmentsKeys.overview(userId) }),
      queryClient.invalidateQueries({ queryKey: landlordRoomKeys.user(userId) }),
    ]);
  };

  const handleFailure = (error: unknown) => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    onModalError(extractMutationErrorMessage(error));
  };

  const updateDraftMutation = useMutation({
    mutationFn: (vars: { contractId: string; payload: UpdateContractDraftRequest }) =>
      contractsDepositsApi.updateDraft(vars.contractId, vars.payload),
    onMutate: () => setActiveAction('update-draft'),
    onSuccess: async (updated) => {
      await invalidateAll(updated.id);
      onSuccessNotice('Đã lưu thay đổi bản nháp hợp đồng.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const sendDraftMutation = useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.sendDraft(contractId),
    onMutate: () => setActiveAction('send-draft'),
    onSuccess: async (updated) => {
      await invalidateAll(updated.id);
      onSuccessNotice('Đã gửi hợp đồng cho người thuê kiểm tra và xác nhận.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const recordHandoverMutation = useMutation({
    mutationFn: (vars: { contractId: string; payload: RecordContractHandoverPayload }) =>
      contractsDepositsApi.recordHandover(vars.contractId, vars.payload),
    onMutate: () => setActiveAction('record-handover'),
    onSuccess: async (_res, vars) => {
      await invalidateAll(vars.contractId);
      onSuccessNotice('Đã lập biên bản bàn giao E0/W0 thành công. Bạn có thể kích hoạt hợp đồng.');
      onCloseHandover?.();
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const activateMutation = useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.activate(contractId),
    onMutate: () => setActiveAction('activate'),
    onSuccess: async (updated) => {
      await invalidateAll(updated.id);
      onSuccessNotice('Đã kích hoạt hợp đồng thuê phòng.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const cancelHoldMutation = useMutation({
    mutationFn: (vars: { contractId: string; reason: string }) =>
      contractsDepositsApi.cancelHold(vars.contractId, { reason: vars.reason }),
    onMutate: () => setActiveAction('cancel-hold'),
    onSuccess: async (updated) => {
      await invalidateAll(updated.id);
      onSuccessNotice('Đã hủy giữ chỗ hợp đồng.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const confirmDepositMutation = useMutation({
    mutationFn: (vars: { receiptId: string; contractId: string }) =>
      contractsDepositsApi.confirmDepositReceipt(vars.receiptId),
    onMutate: () => setActiveAction('confirm-receipt'),
    onSuccess: async (_res, vars) => {
      await invalidateAll(vars.contractId);
      onSuccessNotice('Đã xác nhận biên nhận tiền đặt cọc.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const rejectDepositMutation = useMutation({
    mutationFn: (vars: { receiptId: string; contractId: string; rejectionReason: string }) =>
      contractsDepositsApi.rejectDepositReceipt(vars.receiptId, {
        rejectionReason: vars.rejectionReason,
      }),
    onMutate: () => setActiveAction('reject-receipt'),
    onSuccess: async (_res, vars) => {
      await invalidateAll(vars.contractId);
      onSuccessNotice('Đã từ chối biên nhận cọc. Người thuê có thể tải lên lại trong thời hạn giữ chỗ.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const sendReminderMutation = useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.sendDepositReminder(contractId),
    onMutate: () => setActiveAction('send-reminder'),
    onSuccess: () => {
      onSuccessNotice('Đã gửi thông báo nhắc đóng cọc tới người thuê.');
    },
    onError: handleFailure,
    onSettled: () => setActiveAction(null),
  });

  const isAnyPending =
    updateDraftMutation.isPending ||
    sendDraftMutation.isPending ||
    recordHandoverMutation.isPending ||
    activateMutation.isPending ||
    cancelHoldMutation.isPending ||
    confirmDepositMutation.isPending ||
    rejectDepositMutation.isPending ||
    sendReminderMutation.isPending;

  return {
    activeAction,
    isAnyPending,
    updateDraft: updateDraftMutation.mutate,
    sendDraft: sendDraftMutation.mutate,
    recordHandover: recordHandoverMutation.mutate,
    activate: activateMutation.mutate,
    cancelHold: cancelHoldMutation.mutate,
    confirmDepositReceipt: confirmDepositMutation.mutate,
    rejectDepositReceipt: rejectDepositMutation.mutate,
    sendDepositReminder: sendReminderMutation.mutate,
  };
}
