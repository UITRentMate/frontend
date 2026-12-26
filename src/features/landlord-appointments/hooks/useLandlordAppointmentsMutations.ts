import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import { rentalRequestsApi } from '@/features/rental-requests/api/rentalRequestsApi';
import { rentalRequestKeys } from '@/features/rental-requests/hooks/rentalRequestKeys';
import { viewingAppointmentsApi } from '@/features/viewing-appointments/api/viewingAppointmentsApi';
import { viewingAppointmentKeys } from '@/features/viewing-appointments/hooks/viewingAppointmentKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import type {
  CreateExternalAppointmentInput,
  LandlordMutationAction,
  RejectModalTarget,
} from '../types';
import { buildReschedulePayload } from '../utils/helpers';
import { landlordAppointmentsKeys } from './landlordAppointmentsKeys';

interface UseLandlordAppointmentsMutationsOptions {
  userId: string;
  roomIdByLabel: Record<string, string>;
  pendingReceiptIdByContract: Record<string, string>;
  logout: () => void;
  onInlineSuccess: (message?: string) => void;
  onInlineError: (message: string) => void;
  onModalError: (message: string) => void;
  onCreateExternalSuccess: () => void;
  onCloseReschedule: () => void;
  onCloseReject: () => void;
}

function extractMutationErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể thực hiện thao tác. Vui lòng thử lại.';
}

function toIctIso(dateIso: string, time24: string): string {
  const safeTime = /^\d{2}:\d{2}$/.test(time24) ? time24 : '09:00';
  return `${dateIso}T${safeTime}:00+07:00`;
}

export function useLandlordAppointmentsMutations({
  userId,
  roomIdByLabel,
  pendingReceiptIdByContract,
  logout,
  onInlineSuccess,
  onInlineError,
  onModalError,
  onCreateExternalSuccess,
  onCloseReschedule,
  onCloseReject,
}: UseLandlordAppointmentsMutationsOptions) {
  const queryClient = useQueryClient();
  const [pendingActionsByTarget, setPendingActionsByTarget] = useState<
    Record<string, LandlordMutationAction>
  >({});

  const markTargetPending = (targetId: string, action: LandlordMutationAction) => {
    setPendingActionsByTarget((prev) => ({ ...prev, [targetId]: action }));
  };

  const clearTargetPending = (targetId: string) => {
    setPendingActionsByTarget((prev) => {
      if (!(targetId in prev)) return prev;
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  };

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: landlordAppointmentsKeys.overview(userId) }),
      queryClient.invalidateQueries({ queryKey: viewingAppointmentKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: rentalRequestKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: landlordRoomKeys.user(userId) }),
    ]);
  };

  const handleFailure = (error: unknown, target: 'inline' | 'modal') => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    const message = extractMutationErrorMessage(error);
    if (target === 'modal') {
      onModalError(message);
      return;
    }
    onInlineError(message);
  };

  const approveRequestMutation = useMutation({
    mutationFn: (requestId: string) => rentalRequestsApi.approve(requestId),
    onMutate: (requestId) => markTargetPending(requestId, 'approve-request'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã duyệt yêu cầu thuê và tạo hợp đồng nháp giữ chỗ.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, requestId) => clearTargetPending(requestId),
  });

  const rejectRequestMutation = useMutation({
    mutationFn: ({ targetId, reason }: { targetId: string; reason: string }) =>
      rentalRequestsApi.reject(targetId, { reason }),
    onMutate: ({ targetId }) => markTargetPending(targetId, 'reject-request'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã từ chối yêu cầu thuê phòng.');
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { targetId }) => clearTargetPending(targetId),
  });

  const sendDepositReminderMutation = useMutation({
    mutationFn: (holdId: string) => contractsDepositsApi.sendDepositReminder(holdId),
    onMutate: (holdId) => markTargetPending(holdId, 'send-deposit-reminder'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã gửi thông báo nhắc đóng cọc tới người thuê.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, holdId) => clearTargetPending(holdId),
  });

  const confirmDepositPaymentMutation = useMutation({
    mutationFn: async (holdId: string) => {
      const receiptId = pendingReceiptIdByContract[holdId];
      if (!receiptId) {
        throw new Error('Người thuê chưa nộp biên nhận đặt cọc nào đang chờ duyệt.');
      }
      return contractsDepositsApi.confirmDepositReceipt(receiptId);
    },
    onMutate: (holdId) => markTargetPending(holdId, 'confirm-deposit-payment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã xác nhận biên nhận tiền đặt cọc.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, holdId) => clearTargetPending(holdId),
  });

  const rejectDepositReceiptMutation = useMutation({
    mutationFn: ({ targetId, reason }: { targetId: string; reason: string }) =>
      contractsDepositsApi.rejectDepositReceipt(targetId, { rejectionReason: reason }),
    onMutate: ({ targetId }) => markTargetPending(targetId, 'reject-deposit-receipt'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã từ chối biên nhận tiền đặt cọc. Người thuê có thể nộp lại trong thời hạn giữ chỗ.');
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { targetId }) => clearTargetPending(targetId),
  });

  const cancelDepositHoldMutation = useMutation({
    mutationFn: ({ targetId, reason }: { targetId: string; reason: string }) =>
      contractsDepositsApi.cancelHold(targetId, { reason }),
    onMutate: ({ targetId }) => markTargetPending(targetId, 'cancel-deposit-hold'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã hủy giữ chỗ hợp đồng.');
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { targetId }) => clearTargetPending(targetId),
  });

  const activateContractMutation = useMutation({
    mutationFn: (holdId: string) => contractsDepositsApi.activate(holdId),
    onMutate: (holdId) => markTargetPending(holdId, 'activate-contract'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã kích hoạt hợp đồng thuê phòng.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, holdId) => clearTargetPending(holdId),
  });

  const createExternalMutation = useMutation({
    mutationFn: (input: CreateExternalAppointmentInput) => {
      const roomId = input.roomId?.trim() || roomIdByLabel[input.roomCode];
      if (!roomId) {
        throw new Error('Không tìm thấy mã phòng đã chọn.');
      }
      return viewingAppointmentsApi.createExternal({
        roomId,
        guestName: input.guestName,
        contactPhone: input.phone,
        slotStartAt: toIctIso(input.scheduledDateIso, input.scheduledTime24),
        note: input.note || undefined,
      });
    },
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã tạo lịch hẹn khách vãng lai (CONFIRMED).');
      onCreateExternalSuccess();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  const confirmAppointmentMutation = useMutation({
    mutationFn: ({ appointmentId, slotId }: { appointmentId: string; slotId?: string }) => {
      if (!slotId) {
        throw new Error('Vui lòng chọn khung giờ trước khi xác nhận.');
      }
      return viewingAppointmentsApi.confirm(appointmentId, { selectedSlotId: slotId });
    },
    onMutate: ({ appointmentId }) => markTargetPending(appointmentId, 'confirm-appointment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã xác nhận lịch hẹn xem phòng.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, { appointmentId }) => clearTargetPending(appointmentId),
  });

  const rescheduleAppointmentMutation = useMutation({
    mutationFn: (input: {
      appointmentId: string;
      scheduledDateIso: string;
      scheduledTime24: string;
      note: string;
    }) =>
      viewingAppointmentsApi.reschedule(
        input.appointmentId,
        buildReschedulePayload(
          toIctIso(input.scheduledDateIso, input.scheduledTime24),
          input.note,
        ),
      ),
    onMutate: ({ appointmentId }) => markTargetPending(appointmentId, 'reschedule-appointment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã dời khung giờ lịch hẹn xem phòng.');
      onCloseReschedule();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { appointmentId }) => clearTargetPending(appointmentId),
  });

  const completeAppointmentMutation = useMutation({
    mutationFn: (appointmentId: string) => viewingAppointmentsApi.complete(appointmentId),
    onMutate: (appointmentId) => markTargetPending(appointmentId, 'complete-appointment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã đánh dấu hoàn tất buổi xem phòng.');
    },
    onError: (error) => handleFailure(error, 'inline'),
    onSettled: (_d, _e, appointmentId) => clearTargetPending(appointmentId),
  });

  const rejectAppointmentMutation = useMutation({
    mutationFn: ({ targetId, reason }: { targetId: string; reason: string }) =>
      viewingAppointmentsApi.reject(targetId, { reason }),
    onMutate: ({ targetId }) => markTargetPending(targetId, 'cancel-appointment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã từ chối lịch hẹn xem phòng.');
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { targetId }) => clearTargetPending(targetId),
  });

  const cancelAppointmentMutation = useMutation({
    mutationFn: ({ targetId, reason }: { targetId: string; reason: string }) =>
      viewingAppointmentsApi.cancel(targetId, { reason }),
    onMutate: ({ targetId }) => markTargetPending(targetId, 'cancel-appointment'),
    onSuccess: async () => {
      await invalidateAll();
      onInlineSuccess('Đã hủy lịch hẹn xem phòng.');
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
    onSettled: (_d, _e, { targetId }) => clearTargetPending(targetId),
  });

  const isTargetBusy = (targetId: string) => Boolean(pendingActionsByTarget[targetId]);
  const isCreateExternalPending = createExternalMutation.isPending;
  const isReschedulePending = rescheduleAppointmentMutation.isPending;
  const isRejectModalPending =
    rejectRequestMutation.isPending ||
    rejectDepositReceiptMutation.isPending ||
    cancelDepositHoldMutation.isPending ||
    rejectAppointmentMutation.isPending ||
    cancelAppointmentMutation.isPending;

  return {
    pendingActionsByTarget,
    isCreateExternalPending,
    isReschedulePending,
    isRejectModalPending,
    approveRequest: (requestId: string) => {
      if (!isTargetBusy(requestId)) approveRequestMutation.mutate(requestId);
    },
    sendDepositReminder: (holdId: string) => {
      if (!isTargetBusy(holdId)) sendDepositReminderMutation.mutate(holdId);
    },
    confirmDepositPayment: (holdId: string) => {
      if (!isTargetBusy(holdId)) confirmDepositPaymentMutation.mutate(holdId);
    },
    activateContract: (holdId: string) => {
      if (!isTargetBusy(holdId)) activateContractMutation.mutate(holdId);
    },
    createExternalAppointment: (values: CreateExternalAppointmentInput) => {
      if (!isCreateExternalPending) createExternalMutation.mutate(values);
    },
    confirmAppointment: (appointmentId: string, slotId?: string) => {
      if (!isTargetBusy(appointmentId)) {
        confirmAppointmentMutation.mutate({ appointmentId, slotId });
      }
    },
    submitReschedule: (
      appointmentId: string,
      scheduledDateIso: string,
      scheduledTime24: string,
      note: string,
    ) => {
      if (!isReschedulePending && !isTargetBusy(appointmentId)) {
        rescheduleAppointmentMutation.mutate({
          appointmentId,
          scheduledDateIso,
          scheduledTime24,
          note,
        });
      }
    },
    completeAppointment: (appointmentId: string) => {
      if (!isTargetBusy(appointmentId)) completeAppointmentMutation.mutate(appointmentId);
    },
    submitRejectModal: (target: RejectModalTarget, reason: string) => {
      if (isRejectModalPending || isTargetBusy(target.id)) return;
      if (target.kind === 'request') {
        rejectRequestMutation.mutate({ targetId: target.id, reason });
        return;
      }
      if (target.kind === 'receipt') {
        rejectDepositReceiptMutation.mutate({ targetId: target.id, reason });
        return;
      }
      if (target.kind === 'deposit') {
        cancelDepositHoldMutation.mutate({ targetId: target.id, reason });
        return;
      }
      if (target.status === 'pending') {
        rejectAppointmentMutation.mutate({ targetId: target.id, reason });
        return;
      }
      cancelAppointmentMutation.mutate({ targetId: target.id, reason });
    },
  };
}
