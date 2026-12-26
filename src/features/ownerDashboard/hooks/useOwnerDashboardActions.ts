import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { invoicePaymentsDebtsApi } from '@/features/invoice-payments-debts/api/invoicePaymentsDebtsApi';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import { viewingAppointmentsApi } from '@/features/viewing-appointments/api/viewingAppointmentsApi';
import { viewingAppointmentKeys } from '@/features/viewing-appointments/hooks/viewingAppointmentKeys';

import type { ConfirmAppointmentInput, RescheduleDialogInput } from '../types';
import { ownerDashboardKeys } from './ownerDashboardKeys';

export function useOwnerDashboardActions(userId: string) {
  const queryClient = useQueryClient();

  const invalidateDashboard = () => {
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.user(userId) });
  };

  const confirmAppointment = useMutation({
    mutationFn: (input: ConfirmAppointmentInput) =>
      viewingAppointmentsApi.confirm(input.id, { selectedSlotId: input.selectedSlotId }),
    onSuccess: () => {
      invalidateDashboard();
      void queryClient.invalidateQueries({ queryKey: viewingAppointmentKeys.user(userId) });
    },
  });

  const rescheduleAppointment = useMutation({
    mutationFn: (input: RescheduleDialogInput) =>
      viewingAppointmentsApi.reschedule(input.id, {
        slotStartAt: input.slotStartAt,
        ...(input.note !== undefined ? { note: input.note } : {}),
      }),
    onSuccess: () => {
      invalidateDashboard();
      void queryClient.invalidateQueries({ queryKey: viewingAppointmentKeys.user(userId) });
    },
  });

  const confirmDepositReceipt = useMutation({
    mutationFn: (receiptId: string) => contractsDepositsApi.confirmDepositReceipt(receiptId),
    onSuccess: () => {
      invalidateDashboard();
      void queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.user(userId) });
    },
  });

  const confirmPaymentProof = useMutation({
    mutationFn: (proofId: string) => invoicePaymentsDebtsApi.confirmPaymentProof(proofId),
    onSuccess: () => {
      invalidateDashboard();
      void queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.user(userId) });
      void queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.user(userId) });
    },
  });

  return {
    confirmAppointment,
    rescheduleAppointment,
    confirmDepositReceipt,
    confirmPaymentProof,
  };
}
