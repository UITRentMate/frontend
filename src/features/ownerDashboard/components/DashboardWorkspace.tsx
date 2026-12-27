import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/hooks/useAuth';

import { dashboardSections } from '../constants';
import { useOwnerDashboardActions } from '../hooks/useOwnerDashboardActions';
import type {
  ConfirmAppointmentInput,
  DashboardDialogSelection,
  DashboardWorkspaceProps,
} from '../types';
import { DashboardCards } from './DashboardCards';
import { DashboardDialogs } from './DashboardDialogs';
import { DashboardHeader } from './DashboardHeader';
import { PriorityTasks } from './PriorityTasks';
import { SummarySections } from './SummarySections';

export function DashboardWorkspace({ data }: DashboardWorkspaceProps) {
  const { user } = useAuth();
  const toast = useToast();
  const actions = useOwnerDashboardActions(user?.id ?? '');
  const [searchParams, setSearchParams] = useSearchParams();
  const [localSelection, setSelection] = useState<DashboardDialogSelection | null>(null);
  const confirmingRef = useRef(false);

  const isPending = Object.values(actions).some((action) => action.isPending);
  const roomCode = searchParams.get('room');
  const routeSelection: DashboardDialogSelection | null = roomCode
    ? { type: 'room', code: roomCode }
    : null;
  const selection = localSelection ?? routeSelection;

  const propertyLabel =
    data.appliedFilters.propertyId && data.propertyPreview
      ? data.propertyPreview.name
      : `${data.properties.length} khu trọ hoạt động`;

  const handleClose = () => {
    setSelection(null);
    if (routeSelection) {
      const next = new URLSearchParams(searchParams);
      next.delete('room');
      setSearchParams(next, { replace: true });
    }
    document
      .querySelectorAll<HTMLDetailsElement>('.owner-topbar details[open]')
      .forEach((element) => {
        element.open = false;
      });
  };

  const handleSuccess = (message: string) => {
    toast.success(message);
    handleClose();
  };

  const handleConfirmAppointment = (input: ConfirmAppointmentInput) => {
    if (isPending || confirmingRef.current) return;
    confirmingRef.current = true;
    void actions.confirmAppointment
      .mutateAsync(input)
      .then(() => {
        toast.success('Đã xác nhận lịch hẹn đón khách.');
      })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : 'Không thể xác nhận lịch hẹn lúc này.',
        );
      })
      .finally(() => {
        confirmingRef.current = false;
      });
  };

  return (
    <div className="owner-dashboard">
      <DashboardHeader
        date={data.generatedAt}
        billingMonth={data.appliedFilters.billingMonth}
        utilityProgress={data.utilityProgress}
      />
      <PriorityTasks tasks={data.priorityTasks} />
      <DashboardCards
        roomCounts={data.roomCounts}
        revenue={data.revenue}
        utilityProgress={data.utilityProgress}
        propertyLabel={propertyLabel}
      />
      <SummarySections
        todayAppointments={data.todayAppointments}
        pendingReceipts={data.pendingReceipts}
        propertyPreview={data.propertyPreview}
        isPending={isPending}
        onConfirmAppointment={handleConfirmAppointment}
        onRescheduleAppointment={(id) => setSelection({ type: 'reschedule', id })}
        onReconcileReceipt={(kind, id) => setSelection({ type: 'reconcile', kind, id })}
        onSelectRoom={(code) => setSelection({ type: 'room', code })}
      />
      {selection && (
        <DashboardDialogs
          key={JSON.stringify(selection)}
          selection={selection}
          data={data}
          isPending={isPending}
          onClose={() => {
            if (!isPending) handleClose();
          }}
          onRescheduleAppointment={async (input) => {
            await actions.rescheduleAppointment.mutateAsync(input);
            handleSuccess('Đã cập nhật giờ hẹn xem phòng.');
          }}
          onConfirmDepositReceipt={async (receiptId) => {
            await actions.confirmDepositReceipt.mutateAsync(receiptId);
            handleSuccess('Đã xác nhận biên nhận tiền đặt cọc.');
            requestAnimationFrame(() =>
              document.getElementById(dashboardSections.reconciliation)?.focus(),
            );
          }}
          onConfirmPaymentProof={async (proofId) => {
            await actions.confirmPaymentProof.mutateAsync(proofId);
            handleSuccess('Đã xác nhận chứng từ thanh toán hóa đơn.');
            requestAnimationFrame(() =>
              document.getElementById(dashboardSections.reconciliation)?.focus(),
            );
          }}
        />
      )}
    </div>
  );
}
