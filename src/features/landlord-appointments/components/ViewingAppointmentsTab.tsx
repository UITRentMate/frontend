import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { EmptyState } from '@/components/ui';

import { APPOINTMENT_STATUS_OPTIONS } from '../constants';
import type { ViewingAppointmentsTabProps } from '../types';
import { padTwoDigits } from '../utils/helpers';
import { ConfirmedAppointmentCard } from './ConfirmedAppointmentCard';
import { PendingAppointmentCard } from './PendingAppointmentCard';
import { TodayTimelinePanel } from './TodayTimelinePanel';
import { WeeklyScheduleView } from './WeeklyScheduleView';

export function ViewingAppointmentsTab({
  appointments,
  allAppointmentsCount,
  pendingCount,
  confirmedCount,
  completedCount,
  cancelledCount,
  statusFilter,
  viewMode,
  selectedSlots,
  timeline,
  todayDateLabel,
  todayDateIso,
  pendingActionsByTarget,
  onStatusFilterChange,
  onViewModeChange,
  onSelectSlot,
  onConfirmAppointment,
  onOpenReschedule,
  onOpenCancelAppointment,
  onCompleteAppointment,
  onMessageGuest,
  onClearFilters,
}: ViewingAppointmentsTabProps) {
  const pendingItems = appointments.filter((item) => item.status === 'pending');
  const confirmedOrClosedItems = appointments.filter((item) => item.status !== 'pending');

  const getCountForPill = (key: string): number | null => {
    if (key === 'all') return allAppointmentsCount;
    if (key === 'pending') return pendingCount;
    if (key === 'confirmed') return confirmedCount;
    if (key === 'completed') return completedCount > 0 ? completedCount : null;
    if (key === 'cancelled') return cancelledCount > 0 ? cancelledCount : null;
    return null;
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border
          border-border-subtle bg-surface-card p-[13px]"
      >
        <div className="flex flex-wrap items-center gap-2">
          {APPOINTMENT_STATUS_OPTIONS.map((option) => {
            const isActive = statusFilter === option.key;
            const pillCount = getCountForPill(option.key);

            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusFilterChange(option.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5
                  text-[11px]/[14px] tracking-[0.44px] transition focus-visible:outline-2
                  focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    isActive
                      ? 'border-brand-500 bg-brand-500 font-bold text-white'
                      : option.dotColorClass
                        ? 'border-border-subtle bg-surface-card font-semibold text-text-muted hover:border-brand-200'
                        : 'border-transparent font-semibold text-text-muted hover:bg-canvas'
                  }`}
              >
                {option.dotColorClass && !isActive && (
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-pill ${option.dotColorClass}`}
                  />
                )}
                <span>{option.label}</span>
                {pillCount !== null && (
                  <span
                    className={`rounded-pill px-1.5 text-[11px]/[14px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : option.key === 'pending'
                          ? 'text-warning'
                          : option.key === 'confirmed'
                            ? 'text-secondary-500'
                            : 'text-text-muted'
                    }`}
                  >
                    {padTwoDigits(pillCount)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center rounded-[8px] border border-border-subtle bg-canvas p-1">
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => onViewModeChange('list')}
            className={`inline-flex h-[28px] cursor-pointer items-center gap-1 rounded-[6px] px-2.5
              text-[11px]/[14px] tracking-[0.44px] transition focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                viewMode === 'list'
                  ? 'bg-surface-card font-bold text-brand-500 shadow-soft-xs'
                  : 'font-medium text-text-muted hover:text-text-primary'
              }`}
          >
            <img
              src={landlordAppointmentAssets.viewListIcon}
              alt=""
              className="h-[10.5px] w-[13.5px] shrink-0"
            />
            <span>Danh sách</span>
          </button>

          <button
            type="button"
            aria-pressed={viewMode === 'week'}
            onClick={() => onViewModeChange('week')}
            className={`inline-flex h-[28px] cursor-pointer items-center gap-1 rounded-[6px] px-2.5
              text-[11px]/[14px] tracking-[0.44px] transition focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                viewMode === 'week'
                  ? 'bg-surface-card font-bold text-brand-500 shadow-soft-xs'
                  : 'font-medium text-text-muted hover:text-text-primary'
              }`}
          >
            <img
              src={landlordAppointmentAssets.viewWeekIcon}
              alt=""
              className="h-[10.5px] w-[13.5px] shrink-0"
            />
            <span>Lịch tuần</span>
          </button>
        </div>
      </div>

      {viewMode === 'week' ? (
        <WeeklyScheduleView
          appointments={appointments}
          referenceDateIso={todayDateIso}
          onOpenReschedule={onOpenReschedule}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-8">
            {pendingItems.length > 0 && (
              <section className="flex flex-col gap-3">
                <header className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="size-2.5 rounded-pill bg-warning" aria-hidden="true" />
                    <h2 className="font-heading text-[18px]/[26px] font-semibold tracking-[-0.45px] text-text-primary">
                      Cần xác nhận giờ đón khách
                    </h2>
                    <span className="rounded-pill border border-warning-border bg-warning-soft px-2.5 py-0.5 text-[11px]/[14px] font-bold tracking-[0.44px] text-warning">
                      {padTwoDigits(pendingItems.length)} lịch mới
                    </span>
                  </div>
                  <p className="text-[12px]/[16px] font-medium text-text-muted">
                    Vui lòng chốt giờ sớm trước 2 tiếng
                  </p>
                </header>

                <div className="flex flex-col gap-4">
                  {pendingItems.map((appointment) => {
                    const targetAction = pendingActionsByTarget[appointment.id];
                    const isCardPending = Boolean(targetAction);
                    return (
                      <PendingAppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        selectedSlotId={selectedSlots[appointment.id]}
                        isPending={isCardPending}
                        isConfirming={targetAction === 'confirm-appointment'}
                        onSelectSlot={onSelectSlot}
                        onConfirm={onConfirmAppointment}
                        onOpenReschedule={onOpenReschedule}
                        onOpenCancel={onOpenCancelAppointment}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {confirmedOrClosedItems.length > 0 && (
              <section className="flex flex-col gap-3">
                <header className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="size-2.5 rounded-pill bg-success" aria-hidden="true" />
                    <h2 className="font-heading text-[18px]/[26px] font-semibold tracking-[-0.45px] text-text-primary">
                      Lịch hẹn đã xác nhận — Sắp diễn ra hôm nay
                    </h2>
                    <span className="rounded-pill border border-success-border bg-success-soft px-2.5 py-0.5 text-[11px]/[14px] font-bold tracking-[0.44px] text-secondary-500">
                      {padTwoDigits(confirmedOrClosedItems.length)} lịch hẹn
                    </span>
                  </div>
                  <p className="text-[12px]/[16px] font-semibold text-secondary-500">
                    Khách sắp đến cơ sở
                  </p>
                </header>

                <div className="flex flex-col gap-4">
                  {confirmedOrClosedItems.map((appointment) => {
                    const targetAction = pendingActionsByTarget[appointment.id];
                    const isCardPending = Boolean(targetAction);
                    return (
                      <ConfirmedAppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        isPending={isCardPending}
                        isCompleting={targetAction === 'complete-appointment'}
                        onComplete={onCompleteAppointment}
                        onMessageGuest={onMessageGuest}
                        onOpenReschedule={onOpenReschedule}
                        onOpenCancel={onOpenCancelAppointment}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {appointments.length === 0 && (
              <EmptyState
                title="Không có lịch hẹn phù hợp"
                description="Thử xóa bộ lọc hiện tại hoặc tạo lịch hẹn mới cho khách xem phòng."
                actionLabel="Xóa bộ lọc"
                onAction={onClearFilters}
              />
            )}
          </div>

          <div className="lg:col-span-4">
            <TodayTimelinePanel todayDateLabel={todayDateLabel} milestones={timeline} />
          </div>
        </div>
      )}
    </div>
  );
}
