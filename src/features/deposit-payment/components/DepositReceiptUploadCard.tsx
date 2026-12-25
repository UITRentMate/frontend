import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, Upload } from 'lucide-react';

import Button from '@/components/ui/Button';
import type { DepositSubmissionState } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { validateDepositAmountAgainstSnapshot } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { validateImageUploadFile } from '@/utils/contractValidators';
import { formatCurrency } from '@/utils';

export interface DepositReceiptUploadCardProps {
  depositSnapshot: number;
  submissionState: DepositSubmissionState;
  isSubmitting: boolean;
  serverError: string | null;
  resetSignal?: number;
  onSubmit: (payload: { amount: string; proof: File }) => void;
}

export const DepositReceiptUploadCard: React.FC<DepositReceiptUploadCardProps> = ({
  depositSnapshot,
  submissionState,
  isSubmitting,
  serverError,
  resetSignal = 0,
  onSubmit,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [amountInput, setAmountInput] = useState(String(depositSnapshot));
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  useEffect(() => {
    setAmountInput(String(depositSnapshot));
  }, [depositSnapshot]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setProofFile(null);
    setFileError(null);
    setSubmitAttempted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!proofFile) {
      setPreviewUrl(null);
      return;
    }
    const nextUrl = URL.createObjectURL(proofFile);
    setPreviewUrl(nextUrl);
    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [proofFile]);

  const amountCheck = validateDepositAmountAgainstSnapshot(amountInput, depositSnapshot);
  const disabled = !submissionState.canSubmit || isSubmitting;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) {
      setProofFile(null);
      setFileError(null);
      return;
    }
    const validationErr = validateImageUploadFile(selected, 'Ảnh biên nhận tiền cọc');
    if (validationErr) {
      setProofFile(null);
      setFileError(validationErr);
      event.target.value = '';
      return;
    }
    setFileError(null);
    setProofFile(selected);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    if (disabled) return;
    if (amountCheck.error) return;
    const imgErr = validateImageUploadFile(proofFile, 'Ảnh biên nhận tiền cọc');
    if (imgErr || !proofFile) {
      setFileError(imgErr ?? 'Vui lòng chọn ảnh biên nhận chuyển khoản.');
      return;
    }
    setFileError(null);
    onSubmit({ amount: amountInput.trim(), proof: proofFile });
  };

  return (
    <section
      aria-labelledby="deposit-upload-heading"
      className="rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6 shadow-soft-xs space-y-5"
    >
      <div className="space-y-1">
        <h2
          id="deposit-upload-heading"
          className="font-heading text-lg font-bold text-text-primary"
        >
          Tải lên biên nhận chuyển khoản đặt cọc
        </h2>
        <p className="text-xs sm:text-sm text-text-muted">
          Chuyển khoản theo thỏa thuận với chủ trọ, sau đó tải ảnh biên nhận (JPEG, PNG hoặc WebP,
          tối đa 5MB) để chủ trọ đối soát xác nhận.
        </p>
      </div>

      {!submissionState.canSubmit && submissionState.reason && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-xs sm:text-sm font-medium text-warning-text"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submissionState.reason}</span>
        </div>
      )}

      {submissionState.canSubmit && submissionState.latestReceipt?.status === 'REJECTED' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-xs sm:text-sm text-danger"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Biên nhận trước đã bị từ chối
            {submissionState.latestReceipt.rejectionReason
              ? `: "${submissionState.latestReceipt.rejectionReason}".`
              : '.'}{' '}
            Bạn có thể tải lên biên nhận mới ngay trong thời hạn giữ chỗ.
          </span>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-xs sm:text-sm font-medium text-danger"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="deposit-amount-input"
            className="block text-xs sm:text-sm font-semibold text-text-primary"
          >
            Số tiền đã chuyển khoản (VND) *
          </label>
          <input
            id="deposit-amount-input"
            type="text"
            inputMode="decimal"
            disabled={disabled}
            value={amountInput}
            aria-invalid={amountCheck.error ? true : undefined}
            aria-describedby="deposit-amount-help"
            onChange={(event) => setAmountInput(event.target.value)}
            placeholder={String(depositSnapshot)}
            className="h-11 w-full rounded-sm border border-border-subtle bg-white px-3.5 text-sm font-semibold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas disabled:text-text-disabled"
          />
          <p id="deposit-amount-help" className="text-xs text-text-muted">
            Mức cọc tối thiểu theo hợp đồng:{' '}
            <strong className="text-text-primary">{formatCurrency(depositSnapshot)}</strong>.
          </p>
          {amountCheck.error && (submitAttempted || amountInput.trim().length > 0) && (
            <p role="alert" className="text-xs font-medium text-danger">
              {amountCheck.error}
            </p>
          )}
          {!amountCheck.error && amountCheck.warning && (
            <p
              role="status"
              className="flex items-start gap-1.5 rounded-md border border-warning-border bg-warning-soft px-3 py-2 text-xs font-medium text-warning-text"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{amountCheck.warning}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <p className="block text-xs sm:text-sm font-semibold text-text-primary">
            Ảnh chụp biên nhận chuyển khoản *
          </p>
          <label
            htmlFor="deposit-proof-input"
            className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2 ${
              disabled
                ? 'cursor-not-allowed border-border-subtle bg-canvas text-text-disabled'
                : 'cursor-pointer border-brand-200 bg-brand-50/40 text-text-secondary hover:border-brand-500 hover:bg-brand-50'
            }`}
          >
            <ImagePlus className="h-6 w-6 text-brand-500" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-text-primary">
              {proofFile ? proofFile.name : 'Chọn ảnh biên nhận từ thiết bị'}
            </span>
            <span className="text-xs text-text-muted">
              Hỗ trợ JPEG, PNG, WebP • Dung lượng tối đa 5MB
            </span>
            <input
              ref={fileInputRef}
              id="deposit-proof-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={disabled}
              className="sr-only"
              onChange={handleFileChange}
            />
          </label>

          {fileError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {fileError}
            </p>
          )}

          {previewUrl && proofFile && (
            <div className="overflow-hidden rounded-lg border border-border-subtle bg-canvas">
              <img
                src={previewUrl}
                alt="Xem trước ảnh biên nhận chuyển khoản"
                className="max-h-72 w-full object-contain bg-white"
              />
              <div className="flex items-center justify-between px-3 py-2 text-xs text-text-muted">
                <span className="truncate">{proofFile.name}</span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setProofFile(null);
                    setFileError(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  className="font-semibold text-danger hover:underline cursor-pointer"
                >
                  Xóa ảnh
                </button>
              </div>
            </div>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={disabled || Boolean(amountCheck.error)}
          className="h-11 w-full bg-brand-500 hover:bg-brand-600 text-white"
        >
          <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
          Gửi biên nhận đặt cọc cho chủ trọ
        </Button>

        {submissionState.canSubmit && !amountCheck.error && proofFile && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-secondary-600">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Đã sẵn sàng gửi biên nhận để chủ trọ đối soát.</span>
          </p>
        )}
      </form>
    </section>
  );
};

export default DepositReceiptUploadCard;
