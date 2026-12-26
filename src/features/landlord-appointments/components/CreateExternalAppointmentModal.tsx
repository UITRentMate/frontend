import { useState } from 'react';

import { Button, Input, Modal } from '@/components/ui';

import type {
  CreateExternalAppointmentModalProps,
  ExternalAppointmentFormErrors,
} from '../types';
import { getTodayDateIso, validateExternalAppointment } from '../utils/helpers';

export function CreateExternalAppointmentModal({
  isOpen,
  rooms,
  roomOptions,
  defaultDateIso,
  isPending,
  serverError,
  onClose,
  onSubmit,
}: CreateExternalAppointmentModalProps) {
  const hasRoomOptions = Boolean(roomOptions && roomOptions.length > 0);
  const availableCount = hasRoomOptions ? roomOptions!.length : rooms.length;
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRoomValue, setSelectedRoomValue] = useState(
    hasRoomOptions ? (roomOptions![0]?.id ?? '') : (rooms[0] ?? ''),
  );
  const [scheduledDateIso, setScheduledDateIso] = useState(defaultDateIso || getTodayDateIso());
  const [scheduledTime24, setScheduledTime24] = useState('16:30');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ExternalAppointmentFormErrors>({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending || availableCount === 0) return;
    const matchedOption = roomOptions?.find((opt) => opt.id === selectedRoomValue);
    const payload = {
      guestName,
      phone,
      roomCode: matchedOption ? matchedOption.label : selectedRoomValue,
      roomId: matchedOption ? matchedOption.id : undefined,
      scheduledDateIso,
      scheduledTime24,
      note,
    };
    const nextErrors = validateExternalAppointment(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title="Tạo lịch hẹn ngoài hệ thống"
      description="Ghi nhận lịch khách gọi điện hoặc liên hệ trực tiếp để đồng bộ lên trục thời gian hôm nay."
      size="lg"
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
            id="external-guest-name"
            label="Họ tên khách xem phòng *"
            placeholder="Ví dụ: Nguyễn Minh Khoa"
            value={guestName}
            error={errors.guestName}
            onChange={(event) => setGuestName(event.target.value)}
          />
          <Input
            id="external-guest-phone"
            label="Số điện thoại *"
            placeholder="09xxxxxxxx"
            value={phone}
            error={errors.phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="external-room" className="text-xs font-semibold text-text-primary">
              Phòng hẹn xem *
            </label>
            <select
              id="external-room"
              value={selectedRoomValue}
              disabled={availableCount === 0}
              aria-invalid={errors.roomCode ? true : undefined}
              aria-describedby={errors.roomCode ? 'external-room-error' : undefined}
              onChange={(event) => setSelectedRoomValue(event.target.value)}
              className="h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas disabled:text-text-disabled"
            >
              {availableCount === 0 ? (
                <option value="">Chưa có phòng nào</option>
              ) : hasRoomOptions ? (
                roomOptions!.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))
              ) : (
                rooms.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))
              )}
            </select>
            {availableCount === 0 && (
              <span className="text-xs font-medium text-warning">
                Bạn cần tạo ít nhất một khu trọ và phòng trước khi tạo lịch hẹn.
              </span>
            )}
            {errors.roomCode && (
              <span id="external-room-error" className="text-xs font-medium text-danger">
                {errors.roomCode}
              </span>
            )}
          </div>

          <Input
            id="external-date"
            type="date"
            label="Ngày hẹn *"
            value={scheduledDateIso}
            error={errors.scheduledDateIso}
            onChange={(event) => setScheduledDateIso(event.target.value)}
          />

          <Input
            id="external-time"
            type="time"
            label="Giờ hẹn *"
            value={scheduledTime24}
            error={errors.scheduledTime24}
            onChange={(event) => setScheduledTime24(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="external-note" className="text-xs font-semibold text-text-primary">
            Ghi chú điều phối
          </label>
          <textarea
            id="external-note"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ví dụ: Khách hẹn xem phòng cùng người thân, ưu tiên chỗ để xe..."
            className="w-full rounded-sm border border-border-subtle bg-white px-3.5 py-2 text-sm text-text-primary
              placeholder:text-text-disabled focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-3">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isPending}
            disabled={isPending || availableCount === 0}
          >
            Lưu lịch hẹn
          </Button>
        </div>
      </form>
    </Modal>
  );
}
