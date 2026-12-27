export const landlordAppointmentsKeys = {
  all: ['landlord-appointments'] as const,
  user: (userId: string) => [...landlordAppointmentsKeys.all, userId] as const,
  overview: (userId: string) => [...landlordAppointmentsKeys.user(userId), 'overview'] as const,
  mutations: {
    approveRequest: () => [...landlordAppointmentsKeys.all, 'approve-request'] as const,
    rejectRequest: () => [...landlordAppointmentsKeys.all, 'reject-request'] as const,
    sendDepositReminder: () => [...landlordAppointmentsKeys.all, 'send-deposit-reminder'] as const,
    confirmDepositPayment: () =>
      [...landlordAppointmentsKeys.all, 'confirm-deposit-payment'] as const,
    cancelDepositHold: () => [...landlordAppointmentsKeys.all, 'cancel-deposit-hold'] as const,
    activateContract: () => [...landlordAppointmentsKeys.all, 'activate-contract'] as const,
    createExternalAppointment: () =>
      [...landlordAppointmentsKeys.all, 'create-external-appointment'] as const,
    confirmAppointment: () => [...landlordAppointmentsKeys.all, 'confirm-appointment'] as const,
    rescheduleAppointment: () =>
      [...landlordAppointmentsKeys.all, 'reschedule-appointment'] as const,
    completeAppointment: () => [...landlordAppointmentsKeys.all, 'complete-appointment'] as const,
    cancelAppointment: () => [...landlordAppointmentsKeys.all, 'cancel-appointment'] as const,
  },
};