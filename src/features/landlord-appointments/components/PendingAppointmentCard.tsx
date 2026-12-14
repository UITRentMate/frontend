import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { Button } from '@/components/ui';

import type { PendingAppointmentCardProps } from '../types';
import { formatMoneyVnd } from '../utils/helpers';

export function PendingAppointmentCard({
  appointment,
  selectedSlotId,
  isPending,
  isConfirming,
  onSelectSlot,
  onConfirm,
  onOpenReschedule,
  onOpenCancel,
}: PendingAppointmentCardProps) {
  const activeSlotId =
    selectedSlotId ??
    appointment.selectedSlotId ??
    appointment.proposedSlots?.[0]?.id;
  const hasMultiSlots = Boolean(appointment.proposedSlots?.length);

  return (
    <article
      className="flex flex-col gap-4 rounded-[16px] border border-border-subtle bg-surface-card
        p-[21px] shadow-soft-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1 rounded-[8px] border border-warning-border
              bg-warning-soft px-3 py-1 text-[11px]/[14px] font-bold tracking-[0.44px] text-warning"
          >
            <img
              src={landlordAppointmentAssets.calendarClockAmberIcon}
              alt=""
              className="h-[12.5px] w-[12.5px] shrink-0"
            />
            <span>Chờ chốt giờ</span>
          </span>
          <h3 className="font-heading text-[15px]/[22px] font-bold text-text-primary">
            {appointment.roomCode} • {appointment.floorLabel}
          </h3>
          <span className="text-[13px]/[18px] text-text-muted">
            ({formatMoneyVnd(appointment.monthlyRent)}/tháng)
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[12px]/[16px] font-medium text-text-muted">
          <img
            src={landlordAppointmentAssets.clockHistoryIcon}
            alt=""
            className="h-[10.5px] w-[10.5px] shrink-0"
          />
          <span>{appointment.createdAgo}</span>
        </span>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border
          border-border-subtle bg-canvas/80 p-[15px]"
      >
        <div className="flex items-center gap-3">
          <div
            className={`grid size-10 shrink-0 place-items-center rounded-[12px] font-heading text-[16px]/[24px] font-bold ${
              appointment.avatarTone === 'indigo'
                ? 'bg-surface-accent text-brand-700'
                : 'bg-brand-50 text-brand-500'
            }`}
          >
            {appointment.initials}
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="font-heading text-[15px]/[22px] font-bold text-text-primary">
                {appointment.guestName}
              </strong>
              {appointment.verified && (
                <span
                  className="inline-flex items-center gap-1 rounded-pill border border-success-border
                    bg-success-soft px-2.5 py-0.5 text-[11px]/[14px] font-semibold text-secondary-500"
                >
                  <img
                    src={landlordAppointmentAssets.shieldVerifiedIcon}
                    alt=""
                    className="h-[10.5px] w-[11px] shrink-0"
                  />
                  <span>Đã xác minh</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[13px]/[18px] text-text-muted">
              <img
                src={landlordAppointmentAssets.phoneIcon}
                alt=""
                className="h-[11.25px] w-[11.25px] shrink-0"
              />
              <span>
                {appointment.phone} • {appointment.guestRole}
              </span>
            </div>
          </div>
        </div>

        <p className="text-[12px]/[16px] font-medium text-text-muted">
          {hasMultiSlots ? (
            <>
              Lịch hẹn qua:{' '}
              <strong className="font-semibold text-text-primary">{appointment.sourceLabel}</strong>
            </>
          ) : (
            <>
              Giờ khách muốn xem:{' '}
              <strong className="font-semibold text-brand-500">
                {appointment.preferredTimeLabel ?? appointment.scheduledTimeLabel}
              </strong>
            </>
          )}
        </p>
      </div>

      {hasMultiSlots && appointment.proposedSlots && (
        <div className="flex flex-col gap-1.5 rounded-[12px] border border-border-subtle bg-canvas/40 p-3">
          <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted uppercase">
            KHÁCH ĐỀ XUẤT {appointment.proposedSlots.length} KHUNG GIỜ TIẾP:
          </p>
          {appointment.proposedSlots.map((slot) => {
            const isSelected = activeSlotId === slot.id;
            return (
              <label
                key={slot.id}
                className={`flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-[8px]
                  border px-3 py-2.5 transition ${
                    isSelected
                      ? 'border-brand-500 bg-surface-card'
                      : 'border-transparent hover:border-border-subtle hover:bg-surface-card/70'
                  }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name={`slot-${appointment.id}`}
                    checked={isSelected}
                    onChange={() => onSelectSlot(appointment.id, slot.id)}
                    className="size-4 accent-brand-500"
                  />
                  <span
                    className={`text-[13px]/[18px] ${
                      isSelected ? 'font-semibold text-text-primary' : 'font-normal text-text-muted'
                    }`}
                  >
                    {slot.label}
                  </span>
                </span>

                {isSelected && slot.recommended && (
                  <span className="rounded-[4px] bg-brand-50 px-2 py-0.5 text-[11px]/[16px] font-bold text-brand-500">
                    Khuyên chọn • Đang tích chọn
                  </span>
                )}
                {!isSelected && slot.note && (
                  <span className="text-[12px]/[16px] font-medium text-text-disabled">
                    {slot.note}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      )}

      {appointment.note && (
        <div className="flex items-start gap-2 rounded-[12px] border border-border-subtle bg-brand-50/60 p-3">
          <img
            src={landlordAppointmentAssets.noteChatIcon}
            alt=""
            className="mt-0.5 h-[15px] w-[15px] shrink-0"
          />
          <p className="text-[13px]/[18px] italic text-text-primary">{appointment.note}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            aria-label={`Từ chối hoặc hủy lịch hẹn của ${appointment.guestName}`}
            onClick={() => onOpenCancel(appointment)}
            className="inline-flex size-[40px] cursor-pointer items-center justify-center rounded-[12px]
              border border-danger-border bg-surface-card transition hover:bg-danger-soft
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
              disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src={landlordAppointmentAssets.closeRedIcon}
              alt=""
              className="h-[10.5px] w-[10.5px]"
            />
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => onOpenReschedule(appointment)}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[12px]
              border border-brand-200 bg-surface-card px-4 text-[12px]/[16px] font-semibold
              tracking-[0.18px] text-text-primary transition hover:bg-brand-50 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed
              disabled:opacity-50"
          >
            {hasMultiSlots ? 'Đề xuất giờ khác' : 'Đổi giờ'}
          </button>
        </div>

        <Button
          type="button"
          variant="primary"
          isLoading={isConfirming}
          disabled={isPending}
          onClick={() => onConfirm(appointment.id, activeSlotId)}
          className="h-[40px] cursor-pointer rounded-[12px] px-5 text-[12px]/[16px] font-bold tracking-[0.18px]"
        >
          <img
            src={landlordAppointmentAssets.checkWhiteIcon}
            alt=""
            className="mr-2 h-[9.5px] w-[12.5px] shrink-0"
          />
          <span>{hasMultiSlots ? 'Xác nhận giờ này' : 'Xác nhận lịch'}</span>
        </Button>
      </div>
    </article>
  );
}
