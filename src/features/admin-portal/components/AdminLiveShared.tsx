import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';

import { Button, Loading, Modal } from '@/components/ui';
import { useAdminAuditLogDetail } from '@/features/admin-api/hooks/useAdminApi';

import type {
  AdminAuditDiffModalProps,
  AdminEvidenceRequestModalProps,
  AdminImageViewerModalProps,
  AdminPaginationBarProps,
  AdminReasonDialogProps,
  AdminResolveComplaintModalProps,
  AdminStatusBannerProps,
} from '../types';
import {
  DANGER_BUTTON_CLASS,
  formatAdminDateTime,
  formatJsonPretty,
  getAdminRoleLabel,
  isSafeHttpUrl,
} from '../utils/liveFormatters';

export function AdminStatusBanner({
  tone,
  message,
  onDismiss,
}: AdminStatusBannerProps) {
  const toneClass =
    tone === 'success'
      ? 'border-success-border bg-success-soft text-secondary-700'
      : tone === 'error'
        ? 'border-danger-border bg-danger-soft text-danger'
        : tone === 'warning'
          ? 'border-warning-border bg-warning-soft text-warning-text'
          : 'border-brand-200 bg-brand-50 text-brand-700';

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'info'
        ? Info
        : AlertTriangle;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold ${toneClass}`}
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className="shrink-0 rounded p-0.5 hover:bg-white/60"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function AdminPaginationBar({
  page,
  totalPages,
  total,
  isFetching = false,
  onChangePage,
}: AdminPaginationBarProps) {
  if (total === 0) return null;
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white px-4 py-3 text-xs text-text-secondary">
      <span>
        Tổng cộng <strong className="text-text-primary">{total}</strong> bản ghi • Trang{' '}
        <strong className="text-text-primary">{page}</strong>/{safeTotalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1 || isFetching}
          onClick={() => onChangePage(Math.max(1, page - 1))}
        >
          <ChevronLeft className="mr-1 h-3.5 w-3.5" />
          Trước
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= safeTotalPages || isFetching}
          onClick={() => onChangePage(Math.min(safeTotalPages, page + 1))}
        >
          Sau
          <ChevronRight className="ml-1 h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

const REASON_MODAL_COPY = {
  'lock-user': {
    title: 'Khóa tài khoản người dùng',
    label: 'Lý do khóa tài khoản',
    placeholder: 'Nhập lý do vi phạm (tối thiểu 5 ký tự)...',
    required: true,
    submitLabel: 'Xác nhận khóa',
    isDanger: true,
  },
  'unlock-user': {
    title: 'Mở khóa tài khoản người dùng',
    label: 'Ghi chú mở khóa (tùy chọn)',
    placeholder: 'Nhập ghi chú đối soát nếu có...',
    required: false,
    submitLabel: 'Xác nhận mở khóa',
    isDanger: false,
  },
  'warn-user': {
    title: 'Gửi cảnh báo tới người dùng',
    label: 'Nội dung cảnh báo',
    placeholder: 'Nhập nội dung nhắc nhở (tối thiểu 5 ký tự)...',
    required: true,
    submitLabel: 'Gửi cảnh báo',
    isDanger: false,
  },
  'lock-room': {
    title: 'Khóa phòng vi phạm kiểm duyệt',
    label: 'Lý do khóa phòng',
    placeholder: 'Nhập lý do khóa phòng (tối thiểu 5 ký tự)...',
    required: true,
    submitLabel: 'Xác nhận khóa phòng',
    isDanger: true,
  },
  'unlock-room': {
    title: 'Mở khóa phòng kiểm duyệt',
    label: 'Ghi chú mở khóa (tùy chọn)',
    placeholder: 'Nhập ghi chú xác minh nếu có...',
    required: false,
    submitLabel: 'Xác nhận mở khóa',
    isDanger: false,
  },
} as const;

export function AdminReasonDialog({
  isOpen,
  kind,
  targetLabel,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: AdminReasonDialogProps) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');
  const copy = REASON_MODAL_COPY[kind];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (copy.required && trimmed.length < 5) {
      setLocalError('Vui lòng nhập tối thiểu 5 ký tự.');
      return;
    }
    if (trimmed.length > 1000) {
      setLocalError('Nội dung tối đa 1000 ký tự.');
      return;
    }
    setLocalError('');
    await onSubmit(trimmed);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title={copy.title}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-text-muted">
          Đối tượng: <strong className="text-text-primary">{targetLabel}</strong>
        </p>

        {(errorMessage || localError) && (
          <AdminStatusBanner tone="error" message={localError || errorMessage} />
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="admin-reason-textarea"
            className="block text-xs font-semibold text-text-primary"
          >
            {copy.label} {copy.required && <span className="text-danger">*</span>}
          </label>
          <textarea
            id="admin-reason-textarea"
            rows={4}
            maxLength={1000}
            value={value}
            disabled={isPending}
            onChange={(event) => {
              setValue(event.target.value);
              if (localError) setLocalError('');
            }}
            placeholder={copy.placeholder}
            className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
          />
          <p className="text-right text-[11px] text-text-muted">{value.length}/1000</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isPending}
            className={copy.isDanger ? DANGER_BUTTON_CLASS : ''}
          >
            {copy.submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminImageViewerModal({
  isOpen,
  title,
  imageUrl,
  onClose,
  onRetry,
  isRetrying = false,
}: AdminImageViewerModalProps) {
  const safeUrl = isSafeHttpUrl(imageUrl) ? imageUrl : null;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [isRetryRunning, setIsRetryRunning] = useState(false);
  const isImageFailed = Boolean(safeUrl && failedUrl === safeUrl);
  const retryBusy = Boolean(isRetrying || isRetryRunning);

  const handleClose = () => {
    setFailedUrl(null);
    onClose();
  };

  const handleRetry = async () => {
    const targetUrl = safeUrl;
    if (!onRetry) {
      setFailedUrl((current) => (current === targetUrl ? null : current));
      return;
    }
    setIsRetryRunning(true);
    try {
      await onRetry();
      setFailedUrl((current) => (current === targetUrl ? null : current));
    } catch {
      // Keep fallback visible when retry/refetch fails.
    } finally {
      setIsRetryRunning(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="xl">
      <div className="flex max-h-[75vh] flex-col items-center justify-center gap-3 overflow-auto rounded-xl bg-canvas p-4">
        {safeUrl ? (
          isImageFailed ? (
            <div className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-subtle bg-white px-6 py-12 text-center">
              <p className="text-sm font-medium text-text-secondary">
                Liên kết ảnh đã hết hạn — bấm tải lại để xem
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={retryBusy}
                disabled={retryBusy}
                onClick={() => {
                  void handleRetry();
                }}
              >
                Tải lại
              </Button>
            </div>
          ) : (
            <>
              <img
                src={safeUrl}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setFailedUrl(safeUrl)}
                className="max-h-[65vh] w-auto rounded-lg object-contain bg-white shadow-soft-xs"
              />
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Mở ảnh gốc trong tab mới
              </a>
            </>
          )
        ) : (
          <p className="text-sm text-text-muted">Đường dẫn ảnh không hợp lệ hoặc chưa sẵn sàng.</p>
        )}
      </div>
    </Modal>
  );
}

export function AdminEvidenceRequestModal({
  isOpen,
  reporterId,
  reporterName,
  targetUserId,
  targetUserName,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: AdminEvidenceRequestModalProps) {
  const [recipientId, setRecipientId] = useState(reporterId);
  const [message, setMessage] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 10) {
      setLocalError('Nội dung yêu cầu phải có tối thiểu 10 ký tự.');
      return;
    }
    setLocalError('');
    await onSubmit(recipientId, trimmed);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title="Yêu cầu bổ sung bằng chứng"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {(errorMessage || localError) && (
          <AdminStatusBanner tone="error" message={localError || errorMessage} />
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="complaint-evidence-recipient"
            className="block text-xs font-semibold text-text-primary"
          >
            Người nhận yêu cầu
          </label>
          <select
            id="complaint-evidence-recipient"
            value={recipientId}
            disabled={isPending}
            onChange={(event) => setRecipientId(event.target.value)}
            className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-text-primary focus:border-brand-500 focus:outline-none"
          >
            <option value={reporterId}>Người khiếu nại: {reporterName}</option>
            {targetUserId && (
              <option value={targetUserId}>
                Bên bị khiếu nại: {targetUserName || 'Người dùng'}
              </option>
            )}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="complaint-evidence-message"
            className="block text-xs font-semibold text-text-primary"
          >
            Nội dung cần bổ sung (tối thiểu 10 ký tự) <span className="text-danger">*</span>
          </label>
          <textarea
            id="complaint-evidence-message"
            rows={4}
            maxLength={1000}
            value={message}
            disabled={isPending}
            onChange={(event) => {
              setMessage(event.target.value);
              if (localError) setLocalError('');
            }}
            placeholder="Mô tả rõ tài liệu hoặc bằng chứng cần cung cấp (tối thiểu 10 ký tự)..."
            className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
            Gửi yêu cầu
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminResolveComplaintModal({
  isOpen,
  status,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: AdminResolveComplaintModalProps) {
  const [resolution, setResolution] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = resolution.trim();
    if (trimmed.length < 10) {
      setLocalError('Kết luận xử lý phải có tối thiểu 10 ký tự.');
      return;
    }
    setLocalError('');
    await onSubmit(trimmed);
  };

  const title = status === 'RESOLVED' ? 'Đánh dấu đã giải quyết' : 'Từ chối khiếu nại';

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title={title}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {(errorMessage || localError) && (
          <AdminStatusBanner tone="error" message={localError || errorMessage} />
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="complaint-resolution-input"
            className="block text-xs font-semibold text-text-primary"
          >
            Kết luận xử lý (tối thiểu 10 ký tự) <span className="text-danger">*</span>
          </label>
          <textarea
            id="complaint-resolution-input"
            rows={4}
            maxLength={2000}
            value={resolution}
            disabled={isPending}
            onChange={(event) => {
              setResolution(event.target.value);
              if (localError) setLocalError('');
            }}
            placeholder="Nhập kết quả xác minh và hướng xử lý chính thức (tối thiểu 10 ký tự)..."
            className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className={status === 'REJECTED' ? DANGER_BUTTON_CLASS : ''}
            isLoading={isPending}
          >
            Xác nhận
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminAuditDiffModal({ logId, onClose }: AdminAuditDiffModalProps) {
  const detailQuery = useAdminAuditLogDetail(logId ?? '');

  return (
    <Modal
      isOpen={Boolean(logId)}
      onClose={onClose}
      title="Chi tiết nhật ký kiểm toán"
      size="lg"
    >
      {detailQuery.isLoading ? (
        <Loading message="Đang tải chi tiết bản ghi..." />
      ) : detailQuery.isError || !detailQuery.data ? (
        <AdminStatusBanner
          tone="error"
          message={
            detailQuery.error instanceof Error
              ? detailQuery.error.message
              : 'Không thể tải chi tiết bản ghi nhật ký.'
          }
        />
      ) : (
        <div className="space-y-4 text-xs">
          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-canvas/50 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-text-muted">Hành động</dt>
              <dd className="font-mono font-semibold text-text-primary">
                {detailQuery.data.action}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Thời gian</dt>
              <dd className="font-semibold text-text-primary">
                {formatAdminDateTime(detailQuery.data.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Đối tượng</dt>
              <dd className="font-mono text-text-primary">
                {detailQuery.data.entityType} • {detailQuery.data.entityId}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Người thực hiện</dt>
              <dd className="font-semibold text-text-primary">
                {detailQuery.data.actor
                  ? `${detailQuery.data.actor.fullName} (${getAdminRoleLabel(detailQuery.data.actor.role)})`
                  : 'Hệ thống'}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="font-semibold text-text-secondary">Dữ liệu trước (oldData)</p>
              <pre className="max-h-72 overflow-auto rounded-xl border border-border-subtle bg-canvas p-3 font-mono text-[11px] text-text-primary">
                {formatJsonPretty(detailQuery.data.oldData)}
              </pre>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-text-secondary">Dữ liệu sau (newData)</p>
              <pre className="max-h-72 overflow-auto rounded-xl border border-border-subtle bg-canvas p-3 font-mono text-[11px] text-text-primary">
                {formatJsonPretty(detailQuery.data.newData)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
