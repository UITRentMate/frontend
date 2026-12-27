import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ownerDashboardKeys } from '@/features/ownerDashboard/hooks/ownerDashboardKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordDebtApi } from '../api/landlordDebtApi';
import type {
  DebtMutationAction,
  LandlordDebtLedgerOverview,
  LiquidateBadDebtInput,
  RecordDebtPaymentInput,
  SendDebtReminderInput,
  UpdateLiquidationEvidenceInput,
  WaivePenaltyInput,
} from '../types';
import { formatVnd } from '../utils/helpers';
import { landlordDebtKeys } from './landlordDebtKeys';

interface UseLandlordDebtMutationsOptions {
  userId: string;
  logout: () => void;
  onSuccessNotice: (message: string) => void;
  onInlineError: (message: string) => void;
  onFormError: (message: string) => void;
  onAfterBatchRemind: (recordIds: string[]) => void;
  onAfterRecordPayment: (recordId: string, printAfterSave?: boolean) => void;
  onAfterLiquidate: () => void;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể xử lý thao tác sổ công nợ. Vui lòng thử lại.';
}

export function useLandlordDebtMutations({
  userId,
  logout,
  onSuccessNotice,
  onInlineError,
  onFormError,
  onAfterBatchRemind,
  onAfterRecordPayment,
  onAfterLiquidate,
}: UseLandlordDebtMutationsOptions) {
  const queryClient = useQueryClient();
  const [pendingByRecord, setPendingByRecord] = useState<Record<string, DebtMutationAction>>({});

  const markPending = (recordId: string, action: DebtMutationAction) => {
    setPendingByRecord((prev) => ({ ...prev, [recordId]: action }));
  };

  const clearPending = (recordId: string) => {
    setPendingByRecord((prev) => {
      if (!(recordId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[recordId];
      return next;
    });
  };

  const applySuccess = (data: LandlordDebtLedgerOverview, message: string) => {
    queryClient.setQueryData(landlordDebtKeys.overview(userId), data);
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.all });
    onSuccessNotice(message);
  };

  const handleFailure = (error: unknown, channel: 'inline' | 'form') => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    const message = extractErrorMessage(error);
    if (channel === 'form') {
      onFormError(message);
      return;
    }
    onInlineError(message);
  };

  const sendReminderMutation = useMutation({
    mutationFn: (input: SendDebtReminderInput) => landlordDebtApi.sendReminder(input),
    onMutate: (input) => markPending(input.recordId, 'remind'),
    onSuccess: (res, input) => {
      applySuccess(res.data, `Đã gửi thông báo nhắc nợ qua ${input.channel}.`);
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, input) => clearPending(input.recordId),
  });

  const batchRemindMutation = useMutation({
    mutationFn: (recordIds: string[]) => landlordDebtApi.sendBatchReminders(recordIds),
    onSuccess: (res, recordIds) => {
      applySuccess(
        res.data,
        `Đã gửi nhắc nợ hàng loạt tới ${recordIds.length} phòng quá hạn.`,
      );
      onAfterBatchRemind(recordIds);
    },
    onError: (err) => handleFailure(err, 'inline'),
  });

  const waivePenaltyMutation = useMutation({
    mutationFn: (input: WaivePenaltyInput) => landlordDebtApi.waivePenalty(input),
    onMutate: (input) => markPending(input.recordId, 'waive-penalty'),
    onSuccess: (res, input) => {
      applySuccess(
        res.data,
        `Đã miễn giảm ${formatVnd(input.waiveAmountVnd)} phí phạt quá hạn.`,
      );
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, input) => clearPending(input.recordId),
  });

  const recordPaymentMutation = useMutation({
    mutationFn: (input: RecordDebtPaymentInput) => landlordDebtApi.recordPayment(input),
    onMutate: (input) => markPending(input.recordId, 'record-payment'),
    onSuccess: (res, input) => {
      applySuccess(
        res.data,
        `Đã ghi nhận thu ${formatVnd(input.amountVnd)} & phát hành biên lai điện tử.`,
      );
      onAfterRecordPayment(input.recordId, input.printAfterSave);
    },
    onError: (err) => handleFailure(err, 'form'),
    onSettled: (_data, _err, input) => clearPending(input.recordId),
  });

  const sendReceiptAppMutation = useMutation({
    mutationFn: ({ recordId, receiptId }: { recordId: string; receiptId: string }) =>
      landlordDebtApi.sendReceiptToApp(recordId, receiptId),
    onMutate: ({ recordId }) => markPending(recordId, 'send-receipt'),
    onSuccess: (res) => {
      applySuccess(res.data, 'Đã gửi biên lai điện tử tới ứng dụng RentMate của khách thuê.');
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, vars) => clearPending(vars.recordId),
  });

  const updateEvidenceMutation = useMutation({
    mutationFn: (input: UpdateLiquidationEvidenceInput) =>
      landlordDebtApi.updateLiquidationEvidence(input),
    onMutate: (input) => markPending(input.recordId, 'upload-evidence'),
    onSuccess: (res) => {
      applySuccess(res.data, 'Đã cập nhật ảnh hiện trường vào hồ sơ kiểm tra phòng.');
    },
    onError: (err) => handleFailure(err, 'form'),
    onSettled: (_data, _err, input) => clearPending(input.recordId),
  });

  const liquidateBadDebtMutation = useMutation({
    mutationFn: (input: LiquidateBadDebtInput) => landlordDebtApi.liquidateBadDebt(input),
    onMutate: (input) => markPending(input.recordId, 'liquidate'),
    onSuccess: (res) => {
      applySuccess(
        res.data,
        'Đã hoàn tất đơn phương thanh lý hợp đồng, cấn trừ cọc & mở trống phòng.',
      );
      onAfterLiquidate();
    },
    onError: (err) => handleFailure(err, 'form'),
    onSettled: (_data, _err, input) => clearPending(input.recordId),
  });

  const pendingRecordId = Object.keys(pendingByRecord)[0] ?? null;

  return {
    pendingByRecord,
    pendingRecordId,
    isAnyPending:
      pendingRecordId !== null ||
      batchRemindMutation.isPending,
    sendReminderMutation,
    batchRemindMutation,
    waivePenaltyMutation,
    recordPaymentMutation,
    sendReceiptAppMutation,
    updateEvidenceMutation,
    liquidateBadDebtMutation,
  };
}
