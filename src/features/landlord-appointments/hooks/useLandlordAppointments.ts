import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { APPOINTMENT_MESSAGES } from '../constants';
import { landlordAppointmentsApi } from '../api/landlordAppointmentsApi';
import type {
  AppointmentFilterStatus,
  AppointmentSource,
  AppointmentViewMode,
  AppointmentsTab,
  ConfirmAppointmentInput,
  CreateExternalAppointmentInput,
  DepositHoldItem,
  RejectActionInput,
  RejectModalTarget,
  RentalRequestItem,
  RescheduleAppointmentInput,
  RescheduleModalTarget,
  ViewingAppointmentItem,
} from '../types';
import {
  filterDepositHolds,
  filterRentalRequests,
  filterViewingAppointments,
} from '../utils/helpers';
import { landlordAppointmentsKeys } from './landlordAppointmentsKeys';

export function useLandlordAppointments() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab: AppointmentsTab =
    searchParams.get('tab') === 'appointments' ? 'appointments' : 'requests';

  const [activeTab, setActiveTabState] = useState<AppointmentsTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<AppointmentSource>('all');
  const [showClosedHistory, setShowClosedHistory] = useState(false);
  const [statusFilter, setStatusFilter] = useState<AppointmentFilterStatus>('all');
  const [viewMode, setViewMode] = useState<AppointmentViewMode>('list');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCreateExternalOpen, setIsCreateExternalOpen] = useState(false);
  const [attachmentsTarget, setAttachmentsTarget] = useState<RentalRequestItem | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<RescheduleModalTarget | null>(null);
  const [rejectTarget, setRejectTarget] = useState<RejectModalTarget | null>(null);
  const [notice, setNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  const query = useQuery({
    queryKey: landlordAppointmentsKeys.overview(),
    queryFn: async () => (await landlordAppointmentsApi.getOverview()).data,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const handleTabChange = (tab: AppointmentsTab) => {
    setActiveTabState(tab);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tab);
    setSearchParams(nextParams, { replace: true });
  };

  const applyMutationSuccess = (
    data: NonNullable<typeof query.data>,
    message?: string,
  ) => {
    queryClient.setQueryData(landlordAppointmentsKeys.overview(), data);
    setErrorNotice('');
    if (message) {
      setNotice(message);
    }
  };

  const handleMutationError = (error: unknown) => {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : 'Không thể thực hiện thao tác. Vui lòng thử lại.';
    setErrorNotice(message);
  };

  const approveRequestMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.approveRequest(),
    mutationFn: (requestId: string) => landlordAppointmentsApi.approveRentalRequest(requestId),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const rejectRequestMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.rejectRequest(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.rejectRentalRequest(input),
    onSuccess: (response) => {
      applyMutationSuccess(response.data, response.message);
      setRejectTarget(null);
    },
    onError: handleMutationError,
  });

  const sendDepositReminderMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.sendDepositReminder(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.sendDepositReminder(holdId),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const confirmDepositPaymentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.confirmDepositPayment(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.confirmDepositPayment(holdId),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const cancelDepositHoldMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.cancelDepositHold(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.cancelDepositHold(input),
    onSuccess: (response) => {
      applyMutationSuccess(response.data, response.message);
      setRejectTarget(null);
    },
    onError: handleMutationError,
  });

  const activateContractMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.activateContract(),
    mutationFn: (holdId: string) => landlordAppointmentsApi.activateContract(holdId),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const createExternalMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.createExternalAppointment(),
    mutationFn: (input: CreateExternalAppointmentInput) =>
      landlordAppointmentsApi.createExternalAppointment(input),
    onSuccess: (response) => {
      applyMutationSuccess(response.data, response.message);
      setIsCreateExternalOpen(false);
      handleTabChange('appointments');
    },
    onError: handleMutationError,
  });

  const confirmAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.confirmAppointment(),
    mutationFn: (input: ConfirmAppointmentInput) =>
      landlordAppointmentsApi.confirmAppointment(input),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const rescheduleAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.rescheduleAppointment(),
    mutationFn: (input: RescheduleAppointmentInput) =>
      landlordAppointmentsApi.rescheduleAppointment(input),
    onSuccess: (response) => {
      applyMutationSuccess(response.data, response.message);
      setRescheduleTarget(null);
    },
    onError: handleMutationError,
  });

  const completeAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.completeAppointment(),
    mutationFn: (appointmentId: string) =>
      landlordAppointmentsApi.completeAppointment(appointmentId),
    onSuccess: (response) => applyMutationSuccess(response.data, response.message),
    onError: handleMutationError,
  });

  const cancelAppointmentMutation = useMutation({
    mutationKey: landlordAppointmentsKeys.mutations.cancelAppointment(),
    mutationFn: (input: RejectActionInput) => landlordAppointmentsApi.cancelAppointment(input),
    onSuccess: (response) => {
      applyMutationSuccess(response.data, response.message);
      setRejectTarget(null);
    },
    onError: handleMutationError,
  });

  const isPending =
    approveRequestMutation.isPending ||
    rejectRequestMutation.isPending ||
    sendDepositReminderMutation.isPending ||
    confirmDepositPaymentMutation.isPending ||
    cancelDepositHoldMutation.isPending ||
    activateContractMutation.isPending ||
    createExternalMutation.isPending ||
    confirmAppointmentMutation.isPending ||
    rescheduleAppointmentMutation.isPending ||
    completeAppointmentMutation.isPending ||
    cancelAppointmentMutation.isPending;

  const overview = query.data;
  const rentalRequests = overview?.rentalRequests ?? [];
  const depositHolds = overview?.depositHolds ?? [];
  const appointments = overview?.appointments ?? [];

  const pendingRequestsCount = rentalRequests.filter((item) => item.status === 'pending').length;
  const awaitingDepositCount = depositHolds.filter(
    (item) => item.paymentStatus === 'awaiting_payment',
  ).length;
  const activeDepositCount = depositHolds.filter(
    (item) => item.paymentStatus === 'awaiting_payment' || item.paymentStatus === 'paid',
  ).length;
  const pendingAppointmentsCount = appointments.filter((item) => item.status === 'pending').length;
  const confirmedAppointmentsCount = appointments.filter(
    (item) => item.status === 'confirmed',
  ).length;
  const completedAppointmentsCount = appointments.filter(
    (item) => item.status === 'completed',
  ).length;
  const cancelledAppointmentsCount = appointments.filter(
    (item) => item.status === 'cancelled',
  ).length;

  const filteredRequests = filterRentalRequests(
    rentalRequests,
    searchQuery,
    roomFilter,
    verifiedOnly,
    showClosedHistory,
  );
  const filteredDepositHolds = filterDepositHolds(
    depositHolds,
    searchQuery,
    roomFilter,
    showClosedHistory,
  );
  const filteredAppointments = filterViewingAppointments(
    appointments,
    searchQuery,
    roomFilter,
    statusFilter,
    verifiedOnly,
    sourceFilter,
    showClosedHistory,
  );

  const resetFilters = () => {
    setSearchQuery('');
    setRoomFilter('all');
    setVerifiedOnly(false);
    setSourceFilter('all');
    setStatusFilter('all');
    setShowClosedHistory(false);
  };

  const openRejectRequestModal = (request: RentalRequestItem) => {
    setErrorNotice('');
    setRejectTarget({
      kind: 'request',
      id: request.id,
      title: `Từ chối yêu cầu thuê ${request.roomCode}`,
      subtitle: `Khách thuê: ${request.applicantName} (${request.phone})`,
    });
  };

  const openCancelDepositModal = (hold: DepositHoldItem) => {
    setErrorNotice('');
    setRejectTarget({
      kind: 'deposit',
      id: hold.id,
      title: `Hủy giữ chỗ cọc ${hold.roomCode}`,
      subtitle: `Khách giữ chỗ: ${hold.tenantName} • Tiền cọc ${hold.depositAmount.toLocaleString('vi-VN')} đ`,
    });
  };

  const openCancelAppointmentModal = (appointment: ViewingAppointmentItem) => {
    setErrorNotice('');
    setRejectTarget({
      kind: 'appointment',
      id: appointment.id,
      title: `Hủy lịch hẹn xem ${appointment.roomCode}`,
      subtitle: `Khách hẹn: ${appointment.guestName} (${appointment.scheduledTimeLabel})`,
    });
  };

  const openRescheduleModal = (appointment: ViewingAppointmentItem) => {
    setErrorNotice('');
    const selectedSlot = appointment.proposedSlots?.find(
      (slot) => slot.id === (selectedSlots[appointment.id] ?? appointment.selectedSlotId),
    );
    setRescheduleTarget({
      appointmentId: appointment.id,
      guestName: appointment.guestName,
      roomCode: appointment.roomCode,
      currentDateIso: appointment.scheduledDateIso || '2026-10-28',
      currentTime24: selectedSlot?.time24 ?? '16:00',
    });
  };

  const submitRejectModal = (target: RejectModalTarget, reason: string) => {
    if (isPending) return;
    if (target.kind === 'request') {
      rejectRequestMutation.mutate({ targetId: target.id, reason });
      return;
    }
    if (target.kind === 'deposit') {
      cancelDepositHoldMutation.mutate({ targetId: target.id, reason });
      return;
    }
    cancelAppointmentMutation.mutate({ targetId: target.id, reason });
  };

  const messageApplicantOrGuest = (name: string) => {
    setErrorNotice('');
    setNotice(APPOINTMENT_MESSAGES.CHAT_UNAVAILABLE_NOTICE(name));
  };

  return {
    query,
    overview,
    activeTab,
    handleTabChange,
    searchQuery,
    setSearchQuery,
    roomFilter,
    setRoomFilter,
    showAdvancedFilters,
    setShowAdvancedFilters,
    verifiedOnly,
    setVerifiedOnly,
    sourceFilter,
    setSourceFilter,
    showClosedHistory,
    setShowClosedHistory,
    statusFilter,
    setStatusFilter,
    viewMode,
    setViewMode,
    selectedSlots,
    setSelectedSlot: (appointmentId: string, slotId: string) => {
      setSelectedSlots((prev) => ({ ...prev, [appointmentId]: slotId }));
    },
    filteredRequests,
    filteredDepositHolds,
    filteredAppointments,
    pendingRequestsCount,
    awaitingDepositCount,
    requestsTabBadgeCount: pendingRequestsCount + activeDepositCount,
    appointmentsTabBadgeCount: pendingAppointmentsCount + confirmedAppointmentsCount,
    pendingAppointmentsCount,
    confirmedAppointmentsCount,
    completedAppointmentsCount,
    cancelledAppointmentsCount,
    isPending,
    notice,
    errorNotice,
    clearNotice: () => {
      setNotice('');
      setErrorNotice('');
    },
    resetFilters,
    isHistoryOpen,
    setIsHistoryOpen,
    isCreateExternalOpen,
    setIsCreateExternalOpen: (open: boolean) => {
      setErrorNotice('');
      setIsCreateExternalOpen(open);
    },
    attachmentsTarget,
    setAttachmentsTarget,
    rescheduleTarget,
    closeRescheduleModal: () => setRescheduleTarget(null),
    rejectTarget,
    closeRejectModal: () => setRejectTarget(null),
    approveRequest: (requestId: string) => {
      if (!isPending) approveRequestMutation.mutate(requestId);
    },
    openRejectRequestModal,
    sendDepositReminder: (holdId: string) => {
      if (!isPending) sendDepositReminderMutation.mutate(holdId);
    },
    confirmDepositPayment: (holdId: string) => {
      if (!isPending) confirmDepositPaymentMutation.mutate(holdId);
    },
    openCancelDepositModal,
    activateContract: (holdId: string) => {
      if (!isPending) activateContractMutation.mutate(holdId);
    },
    createExternalAppointment: (values: CreateExternalAppointmentInput) => {
      if (!isPending) createExternalMutation.mutate(values);
    },
    confirmAppointment: (appointmentId: string, slotId?: string) => {
      if (!isPending) confirmAppointmentMutation.mutate({ appointmentId, slotId });
    },
    openRescheduleModal,
    submitReschedule: (
      appointmentId: string,
      scheduledDateIso: string,
      scheduledTime24: string,
      note: string,
    ) => {
      if (!isPending) {
        rescheduleAppointmentMutation.mutate({
          appointmentId,
          scheduledDateIso,
          scheduledTime24,
          note,
        });
      }
    },
    completeAppointment: (appointmentId: string) => {
      if (!isPending) completeAppointmentMutation.mutate(appointmentId);
    },
    openCancelAppointmentModal,
    submitRejectModal,
    messageApplicantOrGuest,
  };
}
