import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ownerDashboardKeys } from '@/features/ownerDashboard/hooks/ownerDashboardKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordUtilitiesApi } from '../api/landlordUtilitiesApi';
import type {
  AddSurchargeInput,
  IssueBatchInvoicesInput,
  LandlordUtilitiesInvoicesOverview,
  RecordPartialPaymentInput,
  RejectTransferInput,
  RoomMeterReadingRow,
  UtilitiesMutationAction,
} from '../types';
import { landlordUtilitiesKeys } from './landlordUtilitiesKeys';

interface UseLandlordUtilitiesMutationsOptions {
  userId: string;
  logout: () => void;
  onSuccessNotice: (message: string) => void;
  onInlineError: (message: string) => void;
  onModalError: (message: string) => void;
  onAfterMetersPersisted: () => void;
  onAfterFinalizeMeters: () => void;
  onAfterIssueBatch: (asDraft?: boolean) => void;
  onAfterSurcharge: () => void;
  onAfterBatchApprove: (approvedIds: string[]) => void;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể xử lý thao tác điện nước & hóa đơn. Vui lòng thử lại.';
}

export function useLandlordUtilitiesMutations({
  userId,
  logout,
  onSuccessNotice,
  onInlineError,
  onModalError,
  onAfterMetersPersisted,
  onAfterFinalizeMeters,
  onAfterIssueBatch,
  onAfterSurcharge,
  onAfterBatchApprove,
}: UseLandlordUtilitiesMutationsOptions) {
  const queryClient = useQueryClient();
  const [pendingActionsByTarget, setPendingActionsByTarget] = useState<
    Record<string, UtilitiesMutationAction>
  >({});

  const markTargetPending = (targetId: string, action: UtilitiesMutationAction) => {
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

  const applySuccess = (data: LandlordUtilitiesInvoicesOverview, message: string) => {
    queryClient.setQueryData(landlordUtilitiesKeys.overview(userId), data);
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.all });
    onSuccessNotice(message);
  };

  const handleFailure = (error: unknown, channel: 'inline' | 'modal') => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    const message = extractErrorMessage(error);
    if (channel === 'modal') {
      onModalError(message);
      return;
    }
    onInlineError(message);
  };

  const saveMetersDraftMutation = useMutation({
    mutationFn: (readings: RoomMeterReadingRow[]) =>
      landlordUtilitiesApi.saveMetersDraft(readings),
    onSuccess: (res) => {
      onAfterMetersPersisted();
      applySuccess(res.data, 'Đã lưu tạm nháp chỉ số điện nước.');
    },
    onError: (err) => handleFailure(err, 'inline'),
  });

  const finalizeMetersMutation = useMutation({
    mutationFn: (readings: RoomMeterReadingRow[]) =>
      landlordUtilitiesApi.finalizeMeters(readings),
    onSuccess: (res) => {
      onAfterMetersPersisted();
      applySuccess(
        res.data,
        'Đã hoàn tất chốt sổ công tơ toàn bộ 19 phòng! Chuyển sang bước Phát hành hóa đơn.',
      );
      onAfterFinalizeMeters();
    },
    onError: (err) => handleFailure(err, 'inline'),
  });

  const addSurchargeMutation = useMutation({
    mutationFn: (input: AddSurchargeInput) => landlordUtilitiesApi.addSurcharge(input),
    onMutate: (input) => {
      markTargetPending(input.roomCode, 'add-surcharge');
    },
    onSuccess: (res, input) => {
      applySuccess(
        res.data,
        `Đã cập nhật "${input.title}" vào hóa đơn phòng ${input.roomCode}.`,
      );
      onAfterSurcharge();
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.roomCode);
    },
  });

  const issueBatchMutation = useMutation({
    mutationFn: (input: IssueBatchInvoicesInput) => landlordUtilitiesApi.issueBatch(input),
    onSuccess: (res, input) => {
      applySuccess(
        res.data,
        input.asDraft
          ? 'Đã lưu bản nháp hàng đợi phát hành hóa đơn.'
          : `Đã phát hành ${input.roomCodes.length} hóa đơn định kỳ & gửi thông báo tới khách thuê.`,
      );
      onAfterIssueBatch(input.asDraft);
    },
    onError: (err) => handleFailure(err, 'inline'),
  });

  const approvePaymentMutation = useMutation({
    mutationFn: (invoiceId: string) => landlordUtilitiesApi.approvePayment(invoiceId),
    onMutate: (invoiceId) => {
      markTargetPending(invoiceId, 'approve-payment');
    },
    onSuccess: (res) => {
      applySuccess(res.data, 'Đã duyệt xác nhận thu đủ tiền vào sổ sách.');
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, invoiceId) => {
      clearTargetPending(invoiceId);
    },
  });

  const batchApproveMutation = useMutation({
    mutationFn: (invoiceIds: string[]) => landlordUtilitiesApi.batchApprove(invoiceIds),
    onSuccess: (res, invoiceIds) => {
      applySuccess(
        res.data,
        `Đã duyệt nhanh ${invoiceIds.length} khoản chuyển khoản vào sổ sách.`,
      );
      onAfterBatchApprove(invoiceIds);
    },
    onError: (err) => handleFailure(err, 'inline'),
  });

  const rejectTransferMutation = useMutation({
    mutationFn: (input: RejectTransferInput) => landlordUtilitiesApi.rejectTransfer(input),
    onMutate: (input) => {
      markTargetPending(input.invoiceId, 'reject-payment');
    },
    onSuccess: (res) => {
      applySuccess(
        res.data,
        'Đã từ chối bill chuyển khoản & chuyển trạng thái về Chưa thanh toán.',
      );
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.invoiceId);
    },
  });

  const recordPartialMutation = useMutation({
    mutationFn: (input: RecordPartialPaymentInput) => landlordUtilitiesApi.recordPartial(input),
    onMutate: (input) => {
      markTargetPending(input.invoiceId, 'record-partial');
    },
    onSuccess: (res) => {
      applySuccess(res.data, 'Đã ghi nhận thanh toán một phần vào hóa đơn.');
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.invoiceId);
    },
  });

  const sendReminderMutation = useMutation({
    mutationFn: (invoiceId: string) => landlordUtilitiesApi.sendReminder(invoiceId),
    onMutate: (invoiceId) => {
      markTargetPending(invoiceId, 'send-reminder');
    },
    onSuccess: (res) => {
      applySuccess(res.data, 'Đã gửi thông báo nhắc đóng tiền hóa đơn qua App/SMS RentMate.');
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, invoiceId) => {
      clearTargetPending(invoiceId);
    },
  });

  return {
    pendingActionsByTarget,
    isAnyPending:
      saveMetersDraftMutation.isPending ||
      finalizeMetersMutation.isPending ||
      addSurchargeMutation.isPending ||
      issueBatchMutation.isPending ||
      approvePaymentMutation.isPending ||
      batchApproveMutation.isPending ||
      rejectTransferMutation.isPending ||
      recordPartialMutation.isPending ||
      sendReminderMutation.isPending,
    saveMetersDraft: saveMetersDraftMutation.mutate,
    finalizeMeters: finalizeMetersMutation.mutate,
    addSurcharge: addSurchargeMutation.mutate,
    issueBatch: issueBatchMutation.mutate,
    approvePayment: approvePaymentMutation.mutate,
    batchApprove: batchApproveMutation.mutate,
    rejectTransfer: rejectTransferMutation.mutate,
    recordPartial: recordPartialMutation.mutate,
    sendReminder: sendReminderMutation.mutate,
  };
}
