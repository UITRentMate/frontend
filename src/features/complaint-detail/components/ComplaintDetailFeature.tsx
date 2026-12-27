import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Trash2, Upload } from 'lucide-react';

import { complaintsManagementApi } from '@/features/complaints-management/api/complaintsManagementApi';
import { complaintsManagementKeys } from '@/features/complaints-management/hooks/complaintsManagementKeys';
import type { ManagedComplaintStatus } from '@/features/complaints-management/types';
import {
  formatIctDateTime,
  getComplaintReasonLabelVi,
  getComplaintStatusLabelVi,
  validateSingleImageFile,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { isValidHttpUrl } from '@/utils/contractValidators';

import { Button, EmptyState } from '@/components/ui';

import type { ComplaintDetailFeatureProps } from '../types';

const STATUS_BADGE_CLASSES: Readonly<Record<ManagedComplaintStatus, string>> = {
  SUBMITTED: 'border-brand-200 bg-brand-50 text-brand-700',
  INVESTIGATING: 'border-indigo-200 bg-indigo-50 text-brand-700',
  NEED_MORE_INFO: 'border-warning-border bg-warning-soft text-warning-text',
  RESOLVED: 'border-success-border bg-success-soft text-success-text',
  REJECTED: 'border-danger-border bg-danger-soft text-danger',
};

const OPEN_STATUSES: ReadonlySet<ManagedComplaintStatus> = new Set([
  'SUBMITTED',
  'INVESTIGATING',
  'NEED_MORE_INFO',
]);

function isSafeHttpUrl(url: string | null | undefined): url is string {
  return Boolean(url) && isValidHttpUrl(url!);
}

export const ComplaintDetailFeature: React.FC<ComplaintDetailFeatureProps> = ({ complaintId }) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const cleanId = (complaintId ?? '').trim();
  const queryClient = useQueryClient();

  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    previewRef.current = evidencePreview;
  }, [evidencePreview]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  useEffect(() => {
    setEvidenceNote('');
    setEvidenceFile(null);
    setEvidencePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setFeedback(null);
  }, [cleanId]);

  const detailQuery = useQuery({
    queryKey: complaintsManagementKeys.detail(userId, cleanId),
    queryFn: ({ signal }) => complaintsManagementApi.getDetail(cleanId, signal),
    enabled: Boolean(user?.id && cleanId),
    staleTime: 30_000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) return false;
      return failureCount < 1;
    },
  });

  const clearEvidence = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setEvidencePreview(null);
    setEvidenceFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const evidenceMutation = useMutation({
    mutationFn: () =>
      complaintsManagementApi.submitEvidence(cleanId, {
        ...(evidenceNote.trim() ? { evidenceNote: evidenceNote.trim() } : {}),
        ...(evidenceFile ? { evidence: evidenceFile } : {}),
      }),
    onSuccess: async () => {
      clearEvidence();
      setEvidenceNote('');
      setFeedback({ kind: 'ok', text: 'Đã bổ sung bằng chứng thành công.' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: complaintsManagementKeys.detail(userId, cleanId) }),
        queryClient.invalidateQueries({ queryKey: complaintsManagementKeys.lists(userId) }),
      ]);
    },
    onError: (err: Error) => {
      setFeedback({ kind: 'err', text: err.message || 'Không thể gửi bằng chứng bổ sung.' });
    },
  });

  if (detailQuery.isLoading && !detailQuery.data) {
    return <div className="h-96 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />;
  }

  const complaint = detailQuery.data;
  if (!complaint) {
    return (
      <EmptyState
        title="Không tìm thấy khiếu nại"
        description={(detailQuery.error as Error)?.message || 'Bạn không có quyền truy cập khiếu nại này.'}
        actionElement={
          <Link to={ROUTES.COMPLAINTS} className="text-xs font-semibold text-brand-600 hover:underline">
            Quay lại danh sách khiếu nại
          </Link>
        }
      />
    );
  }

  const isParty =
    Boolean(user?.id) &&
    (user?.id === complaint.reporter.id || user?.id === complaint.targetUser?.id);
  const canSubmitEvidence = isParty && OPEN_STATUSES.has(complaint.status);
  const ticketTargetPath = complaint.originTicket
    ? user?.role === 'landlord'
      ? `${ROUTES.LANDLORD_INCIDENTS}?ticketId=${encodeURIComponent(complaint.originTicket.id)}`
      : ROUTES.INCIDENT_DETAIL.replace(':id', encodeURIComponent(complaint.originTicket.id))
    : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={ROUTES.COMPLAINTS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh sách khiếu nại
        </Link>
      </div>

      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`rounded-lg border p-3.5 text-xs font-medium ${
            feedback.kind === 'ok'
              ? 'border-success-border bg-success-soft text-success-text'
              : 'border-danger-border bg-danger-soft text-danger'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-text-primary">
              {complaint.subject}
            </h1>
            <p className="text-xs text-text-muted mt-1">
              {getComplaintReasonLabelVi(complaint.reason)} · Gửi lúc {formatIctDateTime(complaint.createdAt)}
            </p>
          </div>
          <span className={`rounded-pill border px-3 py-1 text-xs font-semibold ${STATUS_BADGE_CLASSES[complaint.status]}`}>
            {getComplaintStatusLabelVi(complaint.status)}
          </span>
        </div>

        {complaint.description && (
          <p className="text-sm text-text-secondary whitespace-pre-line">{complaint.description}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-surface-muted/60 p-4 text-xs">
          <div>
            <p className="text-text-muted">Người gửi</p>
            <p className="font-semibold text-text-primary">{complaint.reporter.fullName}</p>
          </div>
          <div>
            <p className="text-text-muted">Bên bị khiếu nại</p>
            <p className="font-semibold text-text-primary">{complaint.targetUser?.fullName ?? '—'}</p>
          </div>
          <div>
            <p className="text-text-muted">Quản trị viên phụ trách</p>
            <p className="font-semibold text-text-primary">{complaint.handledBy?.fullName ?? 'Chưa phân công'}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          {ticketTargetPath && complaint.originTicket && (
            <Link to={ticketTargetPath} className="font-semibold text-brand-600 hover:underline">
              Xem phiếu sự cố: {complaint.originTicket.title} →
            </Link>
          )}
          {complaint.contract && (
            <Link
              to={ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(complaint.contract.id))}
              className="font-semibold text-brand-600 hover:underline"
            >
              Xem hợp đồng liên quan →
            </Link>
          )}
        </div>

        {complaint.evidenceRequestMessage && (
          <div className="rounded-lg border border-warning-border bg-warning-soft p-3.5 text-xs text-warning-text">
            <strong>Yêu cầu bổ sung từ Admin:</strong> {complaint.evidenceRequestMessage}
          </div>
        )}

        {complaint.resolution && (
          <div className="rounded-lg border border-success-border bg-success-soft p-3.5 text-xs text-success-text">
            <strong>Kết luận xử lý:</strong> {complaint.resolution}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-2">
          <h2 className="text-sm font-bold text-text-primary">Bằng chứng ban đầu</h2>
          {isSafeHttpUrl(complaint.evidenceUrl) ? (
            <a href={complaint.evidenceUrl} target="_blank" rel="noreferrer" className="block">
              <img
                src={complaint.evidenceUrl}
                alt="Bằng chứng ban đầu"
                className="max-h-56 rounded-lg border border-border-subtle object-contain bg-surface-muted"
              />
            </a>
          ) : (
            <p className="text-xs text-text-muted">Không có ảnh bằng chứng ban đầu.</p>
          )}
        </section>

        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-2">
          <h2 className="text-sm font-bold text-text-primary">Bằng chứng bổ sung mới nhất</h2>
          {isSafeHttpUrl(complaint.extraEvidenceUrl) ? (
            <a href={complaint.extraEvidenceUrl} target="_blank" rel="noreferrer" className="block">
              <img
                src={complaint.extraEvidenceUrl}
                alt="Bằng chứng bổ sung"
                className="max-h-56 rounded-lg border border-border-subtle object-contain bg-surface-muted"
              />
            </a>
          ) : (
            <p className="text-xs text-text-muted">Chưa có ảnh bổ sung.</p>
          )}
          {complaint.evidenceNote && (
            <p className="text-xs text-text-secondary">
              <strong>Ghi chú:</strong> {complaint.evidenceNote}
            </p>
          )}
        </section>
      </div>

      {canSubmitEvidence && (
        <fieldset disabled={evidenceMutation.isPending} className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-3 disabled:opacity-70">
          <h2 className="font-heading text-base font-bold text-text-primary">Bổ sung bằng chứng</h2>
          <label className="block text-xs font-semibold text-text-primary">
            Ghi chú bổ sung (tùy chọn; nếu nhập phải từ 5–2000 ký tự)
          </label>
          <textarea
            rows={3}
            maxLength={2000}
            value={evidenceNote}
            onChange={(e) => setEvidenceNote(e.target.value)}
            placeholder="Nhập giải trình hoặc ghi chú bổ sung (5–2000 ký tự)..."
            className="w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-xs"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-primary">
              Ảnh bằng chứng bổ sung (tùy chọn 0–1 ảnh · JPEG/PNG/WebP · tối đa 5 MiB)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                if (!file) {
                  clearEvidence();
                  return;
                }
                const err = validateSingleImageFile(file, 'Ảnh bằng chứng');
                if (err) {
                  setFeedback({ kind: 'err', text: err });
                  clearEvidence();
                  return;
                }
                setFeedback(null);
                if (evidencePreview) URL.revokeObjectURL(evidencePreview);
                setEvidenceFile(file);
                setEvidencePreview(URL.createObjectURL(file));
              }}
              className="block w-full text-xs file:mr-3 file:rounded-md file:border file:border-border-subtle file:bg-white file:px-3 file:py-1 file:text-xs file:font-semibold"
            />
            {evidencePreview && (
              <div className="relative inline-block mt-1">
                <img src={evidencePreview} alt="Xem trước" className="h-24 rounded-lg border border-border-subtle object-contain bg-white" />
                <button
                  type="button"
                  aria-label="Xóa ảnh"
                  onClick={clearEvidence}
                  className="absolute right-1 top-1 rounded-full bg-white p-0.5 text-danger shadow cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={evidenceMutation.isPending}
              onClick={() => {
                const trimmedNote = evidenceNote.trim();
                if (!trimmedNote && !evidenceFile) {
                  setFeedback({ kind: 'err', text: 'Vui lòng nhập ghi chú hoặc chọn 1 ảnh bằng chứng.' });
                  return;
                }
                if (trimmedNote.length > 0 && trimmedNote.length < 5) {
                  setFeedback({ kind: 'err', text: 'Ghi chú bổ sung phải từ 5 đến 2000 ký tự.' });
                  return;
                }
                setFeedback(null);
                evidenceMutation.mutate();
              }}
            >
              <Upload className="h-4 w-4 mr-1" aria-hidden="true" />
              Gửi bằng chứng bổ sung
            </Button>
          </div>
        </fieldset>
      )}

      {complaint.evidenceHistory.length > 0 && (
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
          <h2 className="text-sm font-bold text-text-primary">
            Lịch sử trao đổi bằng chứng ({complaint.evidenceHistory.length})
          </h2>
          <ul className="space-y-2 text-xs">
            {complaint.evidenceHistory.map((entry, idx) => (
              <li
                key={`${entry.createdAt}-${idx}`}
                className="rounded-lg border border-border-subtle p-3 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-text-primary">
                    {entry.type === 'EVIDENCE_REQUESTED' ? 'Admin yêu cầu bổ sung' : 'Các bên gửi bằng chứng'}
                  </span>
                  <span className="text-text-muted">{formatIctDateTime(entry.createdAt)}</span>
                </div>
                {entry.message && <p className="text-text-secondary">{entry.message}</p>}
                {isSafeHttpUrl(entry.evidenceUrl) && (
                  <a
                    href={entry.evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block font-semibold text-brand-600 hover:underline"
                  >
                    Xem ảnh đã gửi
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default ComplaintDetailFeature;
