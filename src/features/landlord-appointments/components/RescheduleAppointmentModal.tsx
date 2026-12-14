import { useState } from 'react';

import { Button, Input, Modal } from '@/components/ui';

import type { RescheduleAppointmentModalProps, RescheduleFormErrors } from '../types';
import { getTodayDateIso, validateRescheduleInput } from '../utils/helpers';

export function RescheduleAppointmentModal({
  target,
  isPending,
  serverError,
  onClose,
  onSubmit,
}: RescheduleAppointmentModalProps) {
  const [scheduledDateIso, setScheduledDateIso] = useState(
    target?.currentDateIso || getTodayDateIso(),
  );
  const [scheduledTime24, setScheduledTime24] = useState(target?.currentTime24 ?? '16:00');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<RescheduleFormErrors>({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || isPending) return;
    const nextErrors = validateRescheduleInput(scheduledDateIso, scheduledTime24);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(target.appointmentId, scheduledDateIso, scheduledTime24, note);
  };

  return (
    <Modal
      isOpen={target !== null}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title={target ? `Đề xuất đổi giờ xem ${target.roomCode}` : 'Đổi giờ hẹn'}
      description={target ? `Khách hẹn: ${target.guestName}` : undefined}
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-[10px] border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
          >
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="reschedule-date"
            type="date"
            label="Ngày hẹn mới *"
            value={scheduledDateIso}
            error={errors.scheduledDateIso}
            onChange={(event) => setScheduledDateIso(event.target.value)}
          />
          <Input
            id="reschedule-time"
            type="time"
            label="Khung giờ mới *"
            value={scheduledTime24}
            error={errors.scheduledTime24}
            onChange={(event) => setScheduledTime24(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="reschedule-note" className="text-xs font-semibold text-text-primary">
            Lời nhắn cho khách thuê
          </label>
          <textarea
            id="reschedule-note"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ví dụ: Khung 17h00 đang trùng giờ cao điểm, chủ trọ đề xuất dời sang khung giờ này..."
            className="w-full rounded-sm border border-border-subtle bg-white px-3.5 py-2 text-sm text-text-primary
              placeholder:text-text-disabled focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-3">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Đóng
          </Button>
          <Button type="submit" variant="primary" isLoading={isPending}>
            Xác nhận đổi giờ
          </Button>
        </div>
      </form>
    </Modal>
  );
}
