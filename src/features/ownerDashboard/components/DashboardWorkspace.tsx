import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { XIcon } from '@/components/ui/icons';
import { useAuth } from '@/hooks/useAuth';

import { dashboardSections } from '../constants';
import { useOwnerDashboardActions } from '../hooks/useOwnerDashboardActions';
import type {
  ConfirmAppointmentInput,
  DashboardDialogSelection,
  DashboardFeedback,
  DashboardWorkspaceProps,
} from '../types';
import { DashboardCards } from './DashboardCards';
import { DashboardDialogs } from './DashboardDialogs';
import { DashboardHeader } from './DashboardHeader';
import { PriorityTasks } from './PriorityTasks';
import { SummarySections } from './SummarySections';

export function DashboardWorkspace({ data }: DashboardWorkspaceProps) {
  const { user } = useAuth();
  const actions = useOwnerDashboardActions(user?.id ?? '');
  const [searchParams, setSearchParams] = useSearchParams();
  const [localSelection, setSelection] = useState<DashboardDialogSelection | null>(null);
  const [feedback, setFeedback] = useState<DashboardFeedback | null>(null);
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
    setFeedback({ message, tone: 'success' });
    handleClose();
  };

  const handleConfirmAppointment = (input: ConfirmAppointmentInput) => {
    if (isPending || confirmingRef.current) return;
    confirmingRef.current = true;
    setFeedback(null);
    void actions.confirmAppointment
      .mutateAsync(input)
      .then(() => {
        setFeedback({ message: 'Đã xác nhận lịch hẹn đón khách.', tone: 'success' });
      })
      .catch((error: unknown) => {
        setFeedback({
          message:
            error instanceof Error ? error.message : 'Không thể xác nhận lịch hẹn lúc này.',
          tone: 'error',
        });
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
      {feedback && (
        <div
          className={`fixed right-4 bottom-4 left-4 z-40 flex items-center justify-between gap-3 rounded-lg border p-4 text-sm shadow-soft-md sm:left-auto sm:max-w-md ${
            feedback.tone === 'success'
              ? 'border-success-border bg-success-soft text-secondary-700'
              : 'border-danger-border bg-danger-soft text-red-700'
          }`}
        >
          <p role={feedback.tone === 'error' ? 'alert' : 'status'}>{feedback.message}</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setFeedback(null)}
            aria-label="Đóng thông báo"
            className="min-h-10 min-w-10 shrink-0"
          >
            <XIcon size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}
