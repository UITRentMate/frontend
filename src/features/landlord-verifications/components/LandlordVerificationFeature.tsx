import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ImagePlus,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading, useToast } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import {
  useMyLandlordVerifications,
  useSubmitLandlordVerification,
} from '../hooks/useLandlordVerifications';
import type {
  LandlordApplicationStatus,
  VerificationImageField,
  VerificationUploadSlotProps,
} from '../types';
import { validateKycConsent, validateVerificationFile } from '../utils/validation';

function formatSubmittedAt(iso: string | null): string {
  if (!iso) return '—';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '—';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}

function getStatusBadge(status: LandlordApplicationStatus) {
  if (status === 'APPROVED') {
    return { variant: 'success' as const, label: 'Đã phê duyệt', className: '' };
  }
  if (status === 'REJECTED') {
    return {
      variant: 'warning' as const,
      label: 'Đã từ chối',
      className: 'border border-danger-border! bg-danger-soft! text-danger!',
    };
  }
  return { variant: 'warning' as const, label: 'Đang chờ duyệt', className: '' };
}

function VerificationUploadSlot({
  id,
  label,
  helperText,
  file,
  previewUrl,
  error,
  disabled,
  inputRef,
  onSelect,
  onClear,
}: VerificationUploadSlotProps) {
  return (
    <div className="space-y-2 rounded-xl border border-border-subtle bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label htmlFor={id} className="text-sm font-semibold text-text-primary">
            {label} <span className="text-danger">*</span>
          </label>
          <p className="mt-0.5 text-xs text-text-muted">{helperText}</p>
        </div>
        {file && (
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            aria-label={`Xóa ${label}`}
            className="rounded-lg p-1.5 text-text-muted hover:bg-danger-soft hover:text-danger disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {previewUrl && file ? (
        <div className="overflow-hidden rounded-lg border border-border-subtle bg-canvas">
          <img
            src={previewUrl}
            alt={`Xem trước ${label}`}
            className="h-44 w-full object-contain bg-white"
          />
          <p className="truncate px-3 py-1.5 text-xs text-text-muted">{file.name}</p>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={`flex h-36 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed px-3 text-center transition focus-within:ring-2 focus-within:ring-brand-500 ${
            disabled
              ? 'cursor-not-allowed border-border-subtle bg-canvas text-text-disabled'
              : 'cursor-pointer border-brand-200 bg-brand-50/40 text-text-secondary hover:border-brand-500 hover:bg-brand-50'
          }`}
        >
          <ImagePlus className="h-6 w-6 text-brand-500" aria-hidden="true" />
          <span className="text-xs font-semibold text-text-primary">Chọn ảnh từ thiết bị</span>
          <span className="text-[11px] text-text-muted">JPEG, PNG, WebP • Tối đa 5MB</span>
        </label>
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const picked = event.target.files?.[0] ?? null;
          onSelect(picked);
        }}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function LandlordVerificationFeature() {
  const historyQuery = useMyLandlordVerifications();
  const submitMutation = useSubmitLandlordVerification();
  const toast = useToast();

  const [files, setFiles] = useState<Record<VerificationImageField, File | null>>({
    cccdFront: null,
    cccdBack: null,
    ownershipProof: null,
  });
  const [previews, setPreviews] = useState<Record<VerificationImageField, string | null>>({
    cccdFront: null,
    cccdBack: null,
    ownershipProof: null,
  });
  const [fieldErrors, setFieldErrors] = useState<
    Record<VerificationImageField, string | null>
  >({
    cccdFront: null,
    cccdBack: null,
    ownershipProof: null,
  });
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const frontRef = useRef<HTMLInputElement | null>(null);
  const backRef = useRef<HTMLInputElement | null>(null);
  const proofRef = useRef<HTMLInputElement | null>(null);
  const previewRefs = useRef<Record<VerificationImageField, string | null>>({
    cccdFront: null,
    cccdBack: null,
    ownershipProof: null,
  });

  useEffect(() => {
    const active = previewRefs.current;
    return () => {
      (['cccdFront', 'cccdBack', 'ownershipProof'] as const).forEach((key) => {
        if (active[key]) {
          URL.revokeObjectURL(active[key]);
          active[key] = null;
        }
      });
    };
  }, []);

  const inputRefs: Record<VerificationImageField, React.RefObject<HTMLInputElement | null>> = {
    cccdFront: frontRef,
    cccdBack: backRef,
    ownershipProof: proofRef,
  };

  const clearSlot = (field: VerificationImageField) => {
    if (previewRefs.current[field]) {
      URL.revokeObjectURL(previewRefs.current[field]);
      previewRefs.current[field] = null;
    }
    setFiles((prev) => ({ ...prev, [field]: null }));
    setPreviews((prev) => ({ ...prev, [field]: null }));
    setFieldErrors((prev) => ({ ...prev, [field]: null }));
    const el = inputRefs[field].current;
    if (el) el.value = '';
  };

  const selectSlot = (field: VerificationImageField, label: string, file: File | null) => {
    setFormError(null);
    if (!file) {
      clearSlot(field);
      return;
    }
    const validationErr = validateVerificationFile(file, label);
    if (validationErr) {
      clearSlot(field);
      setFieldErrors((prev) => ({ ...prev, [field]: validationErr }));
      return;
    }
    if (previewRefs.current[field]) {
      URL.revokeObjectURL(previewRefs.current[field]);
    }
    const nextUrl = URL.createObjectURL(file);
    previewRefs.current[field] = nextUrl;
    setFiles((prev) => ({ ...prev, [field]: file }));
    setPreviews((prev) => ({ ...prev, [field]: nextUrl }));
    setFieldErrors((prev) => ({ ...prev, [field]: null }));
  };

  const history = historyQuery.data?.items ?? [];
  const hasPending = history.some((item) => item.status === 'PENDING');
  const hasApproved = history.some((item) => item.status === 'APPROVED');
  const formDisabled = hasPending || hasApproved || submitMutation.isPending;
  const submitDisabled = formDisabled || historyQuery.isLoading;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (submitDisabled) return;

    const frontErr = validateVerificationFile(files.cccdFront, 'CCCD mặt trước');
    const backErr = validateVerificationFile(files.cccdBack, 'CCCD mặt sau');
    const proofErr = validateVerificationFile(
      files.ownershipProof,
      'Giấy tờ quyền sở hữu / cho thuê',
    );
    const nextConsentError = validateKycConsent(privacyConsent);
    setFieldErrors({
      cccdFront: frontErr,
      cccdBack: backErr,
      ownershipProof: proofErr,
    });
    setConsentError(nextConsentError);
    if (frontErr || backErr || proofErr || !files.cccdFront || !files.cccdBack || !files.ownershipProof) {
      setFormError('Vui lòng tải lên đầy đủ 3 ảnh giấy tờ hợp lệ.');
      return;
    }
    if (nextConsentError) {
      setFormError(nextConsentError);
      return;
    }

    try {
      await submitMutation.mutateAsync({
        cccdFront: files.cccdFront,
        cccdBack: files.cccdBack,
        ownershipProof: files.ownershipProof,
      });
      clearSlot('cccdFront');
      clearSlot('cccdBack');
      clearSlot('ownershipProof');
      setPrivacyConsent(false);
      setConsentError(null);
      toast.success('Đã nộp hồ sơ xác minh Chủ trọ thành công. Vui lòng chờ quản trị viên xét duyệt.');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Không thể nộp hồ sơ xác minh lúc này.';
      setFormError(message);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6 py-4 sm:py-8">
      <div className="space-y-2">
        <Link
          to={ROUTES.PROFILE}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại cài đặt tài khoản
        </Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Đăng ký nâng cấp Chủ trọ (KYC)
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Tải lên 3 ảnh chứng thực để quản trị viên thẩm định và cấp quyền đăng tin cho thuê.
            </p>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <ShieldCheck className="h-5 w-5" />
          </span>
        </div>
      </div>

      {hasPending && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-sm font-medium text-warning-text"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Bạn đang có một hồ sơ chờ xét duyệt. Không thể nộp hồ sơ mới cho đến khi có kết quả.</span>
        </div>
      )}

      {hasApproved && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-secondary-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Hồ sơ của bạn đã được phê duyệt. Nếu vai trò chưa cập nhật, vui lòng đăng nhập lại.</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6 shadow-soft-sm"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <VerificationUploadSlot
            id="kyc-cccd-front"
            label="CCCD mặt trước"
            helperText="Rõ nét họ tên, số CCCD và ảnh chân dung"
            file={files.cccdFront}
            previewUrl={previews.cccdFront}
            error={fieldErrors.cccdFront}
            disabled={formDisabled}
            inputRef={frontRef}
            onSelect={(file) => selectSlot('cccdFront', 'CCCD mặt trước', file)}
            onClear={() => clearSlot('cccdFront')}
          />
          <VerificationUploadSlot
            id="kyc-cccd-back"
            label="CCCD mặt sau"
            helperText="Rõ ngày cấp, nơi cấp và mã MRZ"
            file={files.cccdBack}
            previewUrl={previews.cccdBack}
            error={fieldErrors.cccdBack}
            disabled={formDisabled}
            inputRef={backRef}
            onSelect={(file) => selectSlot('cccdBack', 'CCCD mặt sau', file)}
            onClear={() => clearSlot('cccdBack')}
          />
          <VerificationUploadSlot
            id="kyc-ownership-proof"
            label="Giấy tờ sở hữu / cho thuê"
            helperText="Sổ hồng hoặc hợp đồng ủy quyền quản lý"
            file={files.ownershipProof}
            previewUrl={previews.ownershipProof}
            error={fieldErrors.ownershipProof}
            disabled={formDisabled}
            inputRef={proofRef}
            onSelect={(file) =>
              selectSlot('ownershipProof', 'Giấy tờ quyền sở hữu / cho thuê', file)
            }
            onClear={() => clearSlot('ownershipProof')}
          />
        </div>

        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <label
            htmlFor="kyc-privacy-consent"
            className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-text-secondary select-none"
          >
            <input
              id="kyc-privacy-consent"
              type="checkbox"
              checked={privacyConsent}
              disabled={formDisabled}
              aria-invalid={consentError ? true : undefined}
              aria-describedby={consentError ? 'kyc-privacy-consent-error' : undefined}
              onChange={(event) => {
                const checked = event.target.checked;
                setPrivacyConsent(checked);
                if (checked) {
                  setConsentError(null);
                  setFormError((prev) =>
                    prev === validateKycConsent(false) ? null : prev,
                  );
                }
              }}
              className="mt-1 h-4 w-4 shrink-0 rounded border-border-subtle text-brand-500 accent-brand-500 cursor-pointer disabled:cursor-not-allowed"
            />
            <span>
              Tôi đồng ý để RentMate lưu trữ và xử lý hình ảnh CCCD/giấy tờ sở hữu nhằm xác
              minh tài khoản Chủ trọ theo{' '}
              <Link
                to={ROUTES.PRIVACY}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-600 hover:underline"
              >
                Chính sách bảo mật
              </Link>
              . <span className="text-danger">*</span>
            </span>
          </label>
          {consentError && (
            <p
              id="kyc-privacy-consent-error"
              role="alert"
              className="mt-1.5 pl-6.5 text-xs font-medium text-danger"
            >
              {consentError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={formDisabled}
            onClick={() => {
              clearSlot('cccdFront');
              clearSlot('cccdBack');
              clearSlot('ownershipProof');
              setPrivacyConsent(false);
              setConsentError(null);
              setFormError(null);
            }}
          >
            Xóa ảnh đã chọn
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={submitMutation.isPending}
            disabled={submitDisabled}
          >
            <Upload className="mr-2 h-4 w-4" />
            Gửi hồ sơ xác minh
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-text-primary">
          Lịch sử hồ sơ đã nộp
        </h2>
        {historyQuery.isLoading ? (
          <Loading message="Đang tải lịch sử xác minh..." />
        ) : historyQuery.isError ? (
          <EmptyState
            title="Không thể tải lịch sử hồ sơ"
            description={
              historyQuery.error instanceof Error
                ? historyQuery.error.message
                : 'Vui lòng thử lại sau.'
            }
            actionLabel="Thử lại"
            onAction={() => {
              void historyQuery.refetch();
            }}
          />
        ) : history.length === 0 ? (
          <EmptyState
            title="Chưa có hồ sơ xác minh nào"
            description="Sau khi gửi 3 ảnh chứng thực ở trên, trạng thái xét duyệt sẽ hiển thị tại đây."
          />
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-text-secondary">
                        #{item.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-text-muted">
                        Nộp lúc: {formatSubmittedAt(item.submittedAt)}
                        {item.reviewedAt ? ` • Duyệt lúc: ${formatSubmittedAt(item.reviewedAt)}` : ''}
                      </p>
                    </div>
                    <Badge variant={badge.variant} className={badge.className}>
                      {badge.label}
                    </Badge>
                  </div>
                  {item.status === 'REJECTED' && item.rejectionReason && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger">
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>Lý do từ chối: {item.rejectionReason}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
