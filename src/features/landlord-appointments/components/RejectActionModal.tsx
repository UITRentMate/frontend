import { useState } from 'react';

import { Button, Modal } from '@/components/ui';

import type { RejectActionModalProps } from '../types';
import { validateReason } from '../utils/helpers';

export function RejectActionModal({
  target,
  isPending,
  serverError,
  onClose,
  onSubmit,
}: RejectActionModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || isPending) return;
    const validationError = validateReason(reason);
    setError(validationError);
    if (validationError) return;
    onSubmit(target, reason);
  };

  return (
    <Modal
      isOpen={target !== null}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title={target?.title ?? 'Xác nhận từ chối / hủy'}
      description={target?.subtitle}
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reject-reason-input" className="text-xs font-semibold text-text-primary">
            Lý do thực hiện *
          </label>
          <textarea
            id="reject-reason-input"
            rows={3}
            value={reason}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'reject-reason-error' : undefined}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError('');
            }}
            placeholder="Nhập lý do rõ ràng để thông báo cho khách thuê (tối thiểu 5 ký tự)..."
            className={`w-full rounded-sm border bg-white px-3.5 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none ${
              error
                ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                : 'border-border-subtle focus:border-brand-500'
            }`}
          />
          {error && (
            <span id="reject-reason-error" className="text-xs font-medium text-danger">
              {error}
            </span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-3">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Quay lại
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isPending}
            className="bg-danger hover:bg-danger/90 active:bg-danger"
          >
            Xác nhận thực hiện
          </Button>
        </div>
      </form>
    </Modal>
  );
}
