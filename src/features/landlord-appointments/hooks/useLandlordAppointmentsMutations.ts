import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ownerDashboardKeys } from '@/features/ownerDashboard/hooks/ownerDashboardKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordAppointmentsApi } from '../api/landlordAppointmentsApi';
import type {
  ConfirmAppointmentInput,
  CreateExternalAppointmentInput,
  LandlordAppointmentsOverview,
  LandlordMutationAction,
  RejectActionInput,
  RejectModalTarget,
  RescheduleAppointmentInput,
} from '../types';
import { landlordAppointmentsKeys } from './landlordAppointmentsKeys';

interface UseLandlordAppointmentsMutationsOptions {
  userId: string;
  logout: () => void;
  onInlineSuccess: (message?: string) => void;
  onInlineError: (message: string) => void;
  onModalError: (message: string) => void;
  onCreateExternalSuccess: () => void;
  onCloseReschedule: () => void;
  onCloseReject: () => void;
}

function extractMutationErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể thực hiện thao tác. Vui lòng thử lại.';
}

export function useLandlordAppointmentsMutations({
  userId,
  logout,
  onInlineSuccess,
  onInlineError,
  onModalError,
  onCreateExternalSuccess,
  onCloseReschedule,
  onCloseReject,
}: UseLandlordAppointmentsMutationsOptions) {
  const queryClient = useQueryClient();

  const applySuccess = (data: LandlordAppointmentsOverview, message?: string) => {
    queryClient.setQueryData(landlordAppointmentsKeys.overview(userId), data);
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.all });
    onInlineSuccess(message);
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
    mutationKey: landlordAppointmentsKeys.mutations.approveRequest(),
    mutationFn: (requestId: string) => landlordAppointmentsApi.approveRentalRequest(requestId),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const rejectRequestMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.rejectRequest(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.rejectRentalRequest(input),
    onSuccess: (response) => {
      applySuccess(response.data, response.message);
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  const sendDepositReminderMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.sendDepositReminder(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.sendDepositReminder(holdId),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const confirmDepositPaymentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.confirmDepositPayment(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.confirmDepositPayment(holdId),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const cancelDepositHoldMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.cancelDepositHold(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.cancelDepositHold(input),
    onSuccess: (response) => {
      applySuccess(response.data, response.message);
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  const activateContractMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.activateContract(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.activateContract(holdId),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const createExternalMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.createExternalAppointment(),
    mutationFn: (input: CreateExternalAppointmentInput) =>
      landlordAppointmentsApi.createExternalAppointment(input),
    onSuccess: (response) => {
      applySuccess(response.data, response.message);
      onCreateExternalSuccess();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  const confirmAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.confirmAppointment(),
    mutationFn: (input: ConfirmAppointmentInput) =>
      landlordAppointmentsApi.confirmAppointment(input),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const rescheduleAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.rescheduleAppointment(),
    mutationFn: (input: RescheduleAppointmentInput) =>
      landlordAppointmentsApi.rescheduleAppointment(input),
    onSuccess: (response) => {
      applySuccess(response.data, response.message);
      onCloseReschedule();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  const completeAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.completeAppointment(),
    mutationFn: (appointmentId: string) =>
      landlordAppointmentsApi.completeAppointment(appointmentId),
    onSuccess: (response) => applySuccess(response.data, response.message),
    onError: (error) => handleFailure(error, 'inline'),
  });

  const cancelAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.cancelAppointment(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.cancelAppointment(input),
    onSuccess: (response) => {
      applySuccess(response.data, response.message);
      onCloseReject();
    },
    onError: (error) => handleFailure(error, 'modal'),
  });

  let pendingTargetId: string | null = null;
  let pendingAction: LandlordMutationAction | null = null;

  if (approveRequestMutation.isPending) {
    pendingTargetId = approveRequestMutation.variables ?? null;
    pendingAction = 'approve-request';
  } else if (rejectRequestMutation.isPending) {
    pendingTargetId = rejectRequestMutation.variables?.targetId ?? null;
    pendingAction = 'reject-request';
  } else if (sendDepositReminderMutation.isPending) {
    pendingTargetId = sendDepositReminderMutation.variables ?? null;
    pendingAction = 'send-deposit-reminder';
  } else if (confirmDepositPaymentMutation.isPending) {
    pendingTargetId = confirmDepositPaymentMutation.variables ?? null;
    pendingAction = 'confirm-deposit-payment';
  } else if (cancelDepositHoldMutation.isPending) {
    pendingTargetId = cancelDepositHoldMutation.variables?.targetId ?? null;
    pendingAction = 'cancel-deposit-hold';
  } else if (activateContractMutation.isPending) {
    pendingTargetId = activateContractMutation.variables ?? null;
    pendingAction = 'activate-contract';
  } else if (createExternalMutation.isPending) {
    pendingTargetId = '__create_external__';
    pendingAction = 'create-external-appointment';
  } else if (confirmAppointmentMutation.isPending) {
    pendingTargetId = confirmAppointmentMutation.variables?.appointmentId ?? null;
    pendingAction = 'confirm-appointment';
  } else if (rescheduleAppointmentMutation.isPending) {
    pendingTargetId = rescheduleAppointmentMutation.variables?.appointmentId ?? null;
    pendingAction = 'reschedule-appointment';
  } else if (completeAppointmentMutation.isPending) {
    pendingTargetId = completeAppointmentMutation.variables ?? null;
    pendingAction = 'complete-appointment';
  } else if (cancelAppointmentMutation.isPending) {
    pendingTargetId = cancelAppointmentMutation.variables?.targetId ?? null;
    pendingAction = 'cancel-appointment';
  }

  const isTargetBusy = (targetId: string) => pendingTargetId === targetId;

  const isCreateExternalPending = createExternalMutation.isPending;
  const isReschedulePending = rescheduleAppointmentMutation.isPending;
  const isRejectModalPending =
    rejectRequestMutation.isPending ||
    cancelDepositHoldMutation.isPending ||
    cancelAppointmentMutation.isPending;

  return {
    pendingTargetId,
    pendingAction,
    isCreateExternalPending,
    isReschedulePending,
    isRejectModalPending,
    approveRequest: (requestId: string) => {
      if (!isTargetBusy(requestId)) {
        approveRequestMutation.mutate(requestId);
      }
    },
    sendDepositReminder: (holdId: string) => {
      if (!isTargetBusy(holdId)) {
        sendDepositReminderMutation.mutate(holdId);
      }
    },
    confirmDepositPayment: (holdId: string) => {
      if (!isTargetBusy(holdId)) {
        confirmDepositPaymentMutation.mutate(holdId);
      }
    },
    activateContract: (holdId: string) => {
      if (!isTargetBusy(holdId)) {
        activateContractMutation.mutate(holdId);
      }
    },
    createExternalAppointment: (values: CreateExternalAppointmentInput) => {
      if (!isCreateExternalPending) {
        createExternalMutation.mutate(values);
      }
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
      if (!isTargetBusy(appointmentId)) {
        completeAppointmentMutation.mutate(appointmentId);
      }
    },
    submitRejectModal: (target: RejectModalTarget, reason: string) => {
      if (isRejectModalPending || isTargetBusy(target.id)) return;
      if (target.kind === 'request') {
        rejectRequestMutation.mutate({ targetId: target.id, reason });
        return;
      }
      if (target.kind === 'deposit') {
        cancelDepositHoldMutation.mutate({ targetId: target.id, reason });
        return;
      }
      cancelAppointmentMutation.mutate({ targetId: target.id, reason });
    },
  };
}