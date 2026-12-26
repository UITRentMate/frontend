import { useState, type FormEvent } from 'react';

import { Button, Modal } from '@/components/ui';
import { validateViewingReason } from '@/features/viewing-appointments/utils/validation';

import type { CancelViewingModalProps } from '../types';

export function CancelViewingModal({
  appointment,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: CancelViewingModalProps) {
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState('');

  const roomLabel = appointment.room?.roomCode ?? appointment.roomId.slice(0, 8);
  const propertyLabel = appointment.room?.property?.name ?? 'khu trọ';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const error = validateViewingReason(reason);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError('');
    onConfirm(reason.trim());
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Hủy lịch xem phòng ${roomLabel}`}
      description={`Khu trọ: ${propertyLabel}`}
      size="md"
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Giữ lịch hẹn
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            form="cancel-viewing-form"
            isLoading={isSubmitting}
            className="bg-danger text-white hover:bg-rose-700"
          >
            Xác nhận hủy lịch
          </Button>
        </div>
      }
    >
      <form id="cancel-viewing-form" onSubmit={handleSubmit} className="space-y-3">
        <p className="text-xs leading-5 text-muted">
          Chủ trọ sẽ nhận được thông báo hủy lịch kèm lý do của bạn.
        </p>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="cancel-viewing-reason"
              className="text-xs font-semibold text-ink"
            >
              Lý do hủy lịch *
            </label>
            <span className="text-[11px] text-soft tabular-nums">{reason.length}/500</span>
          </div>
          <textarea
            id="cancel-viewing-reason"
            rows={3}
            maxLength={500}
            placeholder="Ví dụ: Đổi kế hoạch cá nhân, muốn đặt lại vào cuối tuần..."
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (validationError) setValidationError('');
            }}
            aria-invalid={Boolean(validationError)}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink placeholder:text-soft focus:border-brand focus:outline-none ${
              validationError ? 'border-danger' : 'border-zinc-200'
            }`}
          />
          {validationError && (
            <p role="alert" className="mt-1 text-xs font-medium text-danger">
              {validationError}
            </p>
          )}
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-danger">
            {errorMessage}
          </p>
        )}
      </form>
    </Modal>
  );
}
