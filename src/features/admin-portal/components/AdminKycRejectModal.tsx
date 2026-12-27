import { useState, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import { MIN_REJECTION_REASON_LENGTH } from '../constants';
import type { AdminKycRejectModalProps } from '../types';

export function AdminKycRejectModal({
  isOpen,
  applicantName,
  kycCode,
  isPending,
  onClose,
  onConfirm,
}: AdminKycRejectModalProps) {
  const [mode, setMode] = useState<'needs_supplement' | 'reject'>('needs_supplement');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleClose = () => {
    setError('');
    setReason('');
    setMode('needs_supplement');
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reason.trim().length < MIN_REJECTION_REASON_LENGTH) {
      setError(`Vui lòng nhập lý do tối thiểu ${MIN_REJECTION_REASON_LENGTH} ký tự.`);
      return;
    }
    setError('');
    onConfirm(mode, reason.trim());
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Xử lý hồ sơ ${kycCode}`}
      description={`Chọn hình thức phản hồi cho ứng viên ${applicantName}.`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('needs_supplement')}
            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              mode === 'needs_supplement'
                ? 'border-warning bg-warning-soft text-warning-text'
                : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas/50'
            }`}
          >
            Yêu cầu bổ sung
          </button>
          <button
            type="button"
            onClick={() => setMode('reject')}
            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              mode === 'reject'
                ? 'border-danger bg-danger-soft text-danger'
                : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas/50'
            }`}
          >
            Từ chối hồ sơ
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="admin-kyc-reject-reason"
            className="mb-1.5 block text-xs font-bold text-text-primary"
          >
            Lý do {mode === 'needs_supplement' ? 'yêu cầu bổ sung' : 'từ chối'}{' '}
            <span className="text-danger">*</span>
          </label>
          <textarea
            id="admin-kyc-reject-reason"
            rows={4}
            value={reason}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setError('');
              setReason(event.target.value);
            }}
            placeholder={
              mode === 'needs_supplement'
                ? 'VD: Vui lòng tải lại Sổ hồng trang 2 hoặc mặt sau CCCD rõ nét hơn.'
                : 'VD: Thông tin chủ sở hữu trên Sổ hồng không trùng khớp với CCCD đăng ký.'
            }
            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isPending}
            className={mode === 'reject' ? 'bg-danger hover:bg-red-600' : ''}
          >
            {mode === 'needs_supplement' ? 'Gửi yêu cầu bổ sung' : 'Xác nhận từ chối'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
