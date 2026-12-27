import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { Button } from '@/components/ui';

import type { ConfirmedAppointmentCardProps } from '../types';
import { formatMoneyVnd } from '../utils/helpers';

export function ConfirmedAppointmentCard({
  appointment,
  isPending,
  isCompleting,
  onComplete,
  onMessageGuest,
  onOpenReschedule,
  onOpenCancel,
}: ConfirmedAppointmentCardProps) {
  const isCompleted = appointment.status === 'completed';
  const isRejected = appointment.status === 'rejected';
  const isCancelled = appointment.status === 'cancelled' || isRejected;

  return (
    <article
      className="flex flex-col gap-4 rounded-[16px] border border-border-subtle bg-surface-card
        p-[21px] shadow-soft-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1 rounded-[8px] border px-3 py-1 text-[11px]/[14px] font-bold tracking-[0.44px] ${
              isCancelled
                ? 'border-danger-border bg-danger-soft text-danger'
                : 'border-success-border bg-success-soft text-secondary-500'
            }`}
          >
            <img
              src={landlordAppointmentAssets.calendarCheckGreenIcon}
              alt=""
              className="h-[13px] w-[13.5px] shrink-0"
            />
            <span>
              {isCompleted
                ? 'Đã hoàn tất'
                : isRejected
                  ? 'Đã từ chối'
                  : isCancelled
                    ? 'Đã hủy'
                    : 'Đã xác nhận'}
            </span>
          </span>
          <h3 className="font-heading text-[15px]/[22px] font-bold text-text-primary">
            {appointment.roomCode} • {appointment.floorLabel}
          </h3>
          <span className="text-[13px]/[18px] text-text-muted">
            ({formatMoneyVnd(appointment.monthlyRent)}/tháng)
          </span>
        </div>

        {appointment.countdownLabel ? (
          <span
            className="inline-flex items-center gap-1 rounded-pill border border-warning-border
              bg-warning-soft px-3 py-0.5 text-[11px]/[14px] font-bold tracking-[0.44px] text-warning"
          >
            <img
              src={landlordAppointmentAssets.hourglassSmallAmberIcon}
              alt=""
              className="h-[11.5px] w-[9.5px] shrink-0"
            />
            <span>{appointment.countdownLabel}</span>
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded-pill bg-brand-50 px-2.5 py-0.5
              text-[11px]/[14px] font-semibold tracking-[0.44px] text-text-muted"
          >
            <img
              src={landlordAppointmentAssets.clockMutedIcon}
              alt=""
              className="h-[11.5px] w-[11.5px] shrink-0"
            />
            <span>{appointment.scheduledTimeLabel}</span>
          </span>
        )}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border
          border-border-subtle bg-canvas/80 p-[15px]"
      >
        <div className="flex items-center gap-3">
          <div
            className={`grid size-10 shrink-0 place-items-center rounded-[12px] font-heading text-[16px]/[24px] font-bold ${
              appointment.avatarTone === 'eco'
                ? 'bg-success-soft text-secondary-500'
                : 'bg-brand-50 text-brand-500'
            }`}
          >
            {appointment.initials}
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="font-heading text-[15px]/[22px] font-bold text-text-primary">
                {appointment.guestName}
              </strong>
              <span className="text-[12px]/[16px] font-medium text-text-muted">
                • {appointment.phone}
              </span>
            </div>

            {appointment.countdownLabel ? (
              <div className="flex items-center gap-1.5 text-[13px]/[18px] font-semibold text-brand-500">
                <img
                  src={landlordAppointmentAssets.clockBlueIcon}
                  alt=""
                  className="h-[13.5px] w-[13.5px] shrink-0"
                />
                <span>{appointment.scheduledTimeLabel}</span>
              </div>
            ) : (
              <p className="text-[13px]/[18px] text-text-muted">{appointment.note}</p>
            )}
          </div>
        </div>

        {appointment.source !== 'external' && (
          <button
            type="button"
            onClick={() => onMessageGuest(appointment.guestName)}
            className="inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] border
              border-brand-200 bg-surface-card px-4 text-[12px]/[16px] font-semibold tracking-[0.18px]
              text-brand-500 transition hover:bg-brand-50 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img
              src={landlordAppointmentAssets.chatBlueIcon}
              alt=""
              className="h-[13.5px] w-[13.5px] shrink-0"
            />
            <span>Nhắn tin trao đổi</span>
          </button>
        )}
      </div>

      {appointment.infoNote && (
        <div className="flex items-start gap-2 rounded-[8px] border border-border-subtle bg-brand-50/60 p-3">
          <img
            src={landlordAppointmentAssets.infoCircleIcon}
            alt=""
            className="mt-0.5 h-[15px] w-[13.5px] shrink-0"
          />
          <p className="text-[12px]/[19px] font-medium text-text-muted">{appointment.infoNote}</p>
        </div>
      )}

      {appointment.cancelReason && (
        <div className="rounded-[8px] border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger">
          <strong>{isRejected ? 'Lý do từ chối:' : 'Lý do hủy:'}</strong> {appointment.cancelReason}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <p className="text-[12px]/[16px] font-medium text-text-muted">
          {appointment.roomReadyNote ?? 'Trạng thái phòng: Đang mở cửa sẵn sàng'}
        </p>

        {appointment.status === 'confirmed' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => onOpenReschedule(appointment)}
              className="inline-flex h-[36px] cursor-pointer items-center rounded-[10px] border
                border-brand-200 bg-surface-card px-3 text-[12px]/[16px] font-semibold text-text-primary
                transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Đổi giờ
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => onOpenCancel(appointment)}
              className="inline-flex h-[36px] cursor-pointer items-center rounded-[10px] border
                border-danger-border bg-surface-card px-3 text-[12px]/[16px] font-semibold text-danger
                transition hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy
            </button>
            <Button
              type="button"
              variant="eco"
              isLoading={isCompleting}
              disabled={isPending}
              onClick={() => onComplete(appointment.id)}
              className="h-[40px] cursor-pointer rounded-[12px] px-5 text-[12px]/[16px] font-bold tracking-[0.18px]"
            >
              <img
                src={landlordAppointmentAssets.checkBadgeWhiteIcon}
                alt=""
                className="mr-2 h-[15px] w-[15px] shrink-0"
              />
              <span>✓ Xác nhận đã xem phòng xong</span>
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
