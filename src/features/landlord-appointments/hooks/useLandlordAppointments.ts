import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import type {
  AppointmentFilterStatus,
  AppointmentSource,
  AppointmentViewMode,
  AppointmentsTab,
  DepositHoldItem,
  RejectModalTarget,
  RentalRequestItem,
  RescheduleModalTarget,
  ViewingAppointmentItem,
} from '../types';
import {
  filterDepositHolds,
  filterRentalRequests,
  filterViewingAppointments,
  getTodayDateIso,
} from '../utils/helpers';
import { useLandlordAppointmentsMutations } from './useLandlordAppointmentsMutations';
import { useLandlordAppointmentsOverview } from './useLandlordAppointmentsOverview';

export function useLandlordAppointments() {
  const navigate = useNavigate();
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
  const [modalError, setModalError] = useState('');

  const { query, userId, logout } = useLandlordAppointmentsOverview();

  const handleTabChange = (tab: AppointmentsTab) => {
    setActiveTabState(tab);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tab);
    setSearchParams(nextParams, { replace: true });
  };

  const mutations = useLandlordAppointmentsMutations({
    userId,
    roomIdByLabel: query.data?.roomIdByLabel ?? {},
    pendingReceiptIdByContract: query.data?.pendingReceiptIdByContract ?? {},
    logout,
    onInlineSuccess: (message) => {
      setErrorNotice('');
      setModalError('');
      if (message) {
        setNotice(message);
      }
    },
    onInlineError: (message) => {
      setNotice('');
      setErrorNotice(message);
    },
    onModalError: (message) => {
      setModalError(message);
    },
    onCreateExternalSuccess: () => {
      setIsCreateExternalOpen(false);
      setModalError('');
      handleTabChange('appointments');
    },
    onCloseReschedule: () => {
      setRescheduleTarget(null);
      setModalError('');
    },
    onCloseReject: () => {
      setRejectTarget(null);
      setModalError('');
    },
  });

  const overview = query.data;
  const defaultDateIso = overview?.todayDateIso || getTodayDateIso();
  const rentalRequests = overview?.rentalRequests ?? [];
  const depositHolds = overview?.depositHolds ?? [];
  const appointments = overview?.appointments ?? [];

  const pendingRequestsCount = rentalRequests.filter((item) => item.status === 'pending').length;
  const awaitingDepositCount = depositHolds.filter((item) =>
    item.contractStatus
      ? item.contractStatus === 'AWAITING_DEPOSIT'
      : item.paymentStatus === 'awaiting_payment',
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
    (item) => item.status === 'cancelled' || item.status === 'rejected',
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
    setModalError('');
    setRejectTarget({
      kind: 'request',
      id: request.id,
      title: `Từ chối yêu cầu thuê ${request.roomCode}`,
      subtitle: request.phone
        ? `Khách thuê: ${request.applicantName} (${request.phone})`
        : `Khách thuê: ${request.applicantName}`,
    });
  };

  const openRejectReceiptModal = (hold: DepositHoldItem) => {
    if (!hold.pendingReceiptId) return;
    setModalError('');
    setRejectTarget({
      kind: 'receipt',
      id: hold.pendingReceiptId,
      title: `Từ chối biên nhận cọc ${hold.roomCode}`,
      subtitle: `Khách giữ chỗ: ${hold.tenantName} • Biên nhận ${(hold.pendingReceiptAmount ?? hold.depositAmount).toLocaleString('vi-VN')} đ`,
    });
  };

  const openCancelDepositModal = (hold: DepositHoldItem) => {
    setModalError('');
    setRejectTarget({
      kind: 'deposit',
      id: hold.id,
      title: `Hủy giữ chỗ cọc ${hold.roomCode}`,
      subtitle: `Khách giữ chỗ: ${hold.tenantName} • Tiền cọc ${hold.depositAmount.toLocaleString('vi-VN')} đ`,
    });
  };

  const openCancelAppointmentModal = (appointment: ViewingAppointmentItem) => {
    setModalError('');
    const isPending = appointment.status === 'pending';
    setRejectTarget({
      kind: 'appointment',
      id: appointment.id,
      status: appointment.status,
      title: `${isPending ? 'Từ chối' : 'Hủy'} lịch hẹn xem ${appointment.roomCode}`,
      subtitle: `Khách hẹn: ${appointment.guestName} (${appointment.scheduledTimeLabel})`,
    });
  };

  const openRescheduleModal = (appointment: ViewingAppointmentItem) => {
    if (
      appointment.status === 'completed' ||
      appointment.status === 'cancelled' ||
      appointment.status === 'rejected'
    ) {
      return;
    }
    setModalError('');
    const selectedSlot = appointment.proposedSlots?.find(
      (slot) => slot.id === (selectedSlots[appointment.id] ?? appointment.selectedSlotId),
    );
    setRescheduleTarget({
      appointmentId: appointment.id,
      guestName: appointment.guestName,
      roomCode: appointment.roomCode,
      currentDateIso: appointment.scheduledDateIso || defaultDateIso,
      currentTime24: selectedSlot?.time24 ?? appointment.proposedSlots?.[0]?.time24 ?? '16:00',
    });
  };

  const closeRescheduleModal = () => {
    setRescheduleTarget(null);
    setModalError('');
  };

  const closeRejectModal = () => {
    setRejectTarget(null);
    setModalError('');
  };

  const messageApplicantOrGuest = (_name: string) => {
    setErrorNotice('');
    navigate(ROUTES.MESSAGES);
  };

  return {
    query,
    overview,
    defaultDateIso,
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
    pendingActionsByTarget: mutations.pendingActionsByTarget,
    isCreateExternalPending: mutations.isCreateExternalPending,
    isReschedulePending: mutations.isReschedulePending,
    isRejectModalPending: mutations.isRejectModalPending,
    notice,
    errorNotice,
    modalError,
    clearNotice: () => {
      setNotice('');
      setErrorNotice('');
    },
    resetFilters,
    isHistoryOpen,
    setIsHistoryOpen,
    isCreateExternalOpen,
    setIsCreateExternalOpen: (open: boolean) => {
      setModalError('');
      setIsCreateExternalOpen(open);
    },
    attachmentsTarget,
    setAttachmentsTarget,
    rescheduleTarget,
    closeRescheduleModal,
    rejectTarget,
    closeRejectModal,
    approveRequest: mutations.approveRequest,
    openRejectRequestModal,
    sendDepositReminder: mutations.sendDepositReminder,
    confirmDepositPayment: mutations.confirmDepositPayment,
    openRejectReceiptModal,
    openCancelDepositModal,
    activateContract: mutations.activateContract,
    createExternalAppointment: mutations.createExternalAppointment,
    confirmAppointment: mutations.confirmAppointment,
    openRescheduleModal,
    submitReschedule: mutations.submitReschedule,
    completeAppointment: mutations.completeAppointment,
    openCancelAppointmentModal,
    submitRejectModal: mutations.submitRejectModal,
    messageApplicantOrGuest,
  };
}