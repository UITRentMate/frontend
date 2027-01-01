import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, AlertTriangle, CheckCircle2, FileText, Trash2 } from 'lucide-react';

import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import type {
  RepairAttachmentItemDTO,
  RepairTicketStatus,
} from '@/features/repair-tickets/types';
import {
  formatIctDateTime,
  formatVndAmount,
  getRepairPriorityLabelVi,
  getRepairStatusLabelVi,
  validateRepairRejectForm,
  validateSingleImageFile,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { isValidHttpUrl } from '@/utils/contractValidators';

import { Button, EmptyState, useToast } from '@/components/ui';

import type { IncidentDetailProps, IncidentPreviewItem } from '../types';

const STATUS_BADGE_CLASSES: Readonly<Record<RepairTicketStatus, string>> = {
  OPEN: 'border-warning-border bg-warning-soft text-warning-text',
  IN_PROGRESS: 'border-brand-200 bg-brand-50 text-brand-700',
  AWAITING_CONFIRMATION: 'border-indigo-200 bg-indigo-50 text-brand-700',
  CLOSED: 'border-border-subtle bg-surface-muted text-text-secondary',
};

function renderGallery(items: readonly RepairAttachmentItemDTO[], emptyText: string) {
  const safeItems = items.filter((att) => Boolean(att.fileUrl) && isValidHttpUrl(att.fileUrl));
  if (safeItems.length === 0) {
    return (
      <p className="text-xs text-text-muted">
        {items.length > 0 ? 'Đường dẫn ảnh không hợp lệ.' : emptyText}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {safeItems.map((att) => (
        <a
          key={att.id}
          href={att.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-lg border border-border-subtle overflow-hidden bg-surface-muted hover:opacity-90"
        >
          <img src={att.fileUrl} alt={att.reason ?? 'Ảnh sự cố'} className="h-28 w-full object-cover" />
        </a>
      ))}
    </div>
  );
}

export const IncidentDetailFeature: React.FC<IncidentDetailProps> = ({ incidentId }) => {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const cleanId = incidentId.trim();
  const queryClient = useQueryClient();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [reopenPreviews, setReopenPreviews] = useState<IncidentPreviewItem[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    previewUrlsRef.current = reopenPreviews.map((p) => p.url);
  }, [reopenPreviews]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    setConfirmOpen(false);
    setRejectOpen(false);
    setRejectReason('');
    setFeedback(null);
    setReopenPreviews((prev) => {
      for (const p of prev) URL.revokeObjectURL(p.url);
      return [];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [cleanId]);

  const detailQuery = useQuery({
    queryKey: repairTicketKeys.detail(userId, cleanId),
    queryFn: ({ signal }) => repairTicketsApi.getDetail(cleanId, signal),
    enabled: Boolean(user?.id && cleanId),
    staleTime: 30_000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) return false;
      return failureCount < 1;
    },
  });

  const ticket = detailQuery.data;
  const billedInvoiceId = ticket?.billedInvoiceId ?? '';
  const billedInvoiceQuery = useQuery({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, billedInvoiceId),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(billedInvoiceId, signal),
    enabled: Boolean(user?.id && billedInvoiceId),
    staleTime: 60_000,
    retry: false,
  });
  const canShowBilledInvoiceLink = Boolean(
    ticket?.billedInvoiceId &&
      billedInvoiceQuery.data &&
      billedInvoiceQuery.data.status !== 'DRAFT',
  );

  const invalidateTicket = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: repairTicketKeys.detail(userId, cleanId) }),
      queryClient.invalidateQueries({ queryKey: repairTicketKeys.lists(userId) }),
    ]);
  };

  const confirmMutation = useMutation({
    mutationFn: () => repairTicketsApi.confirmCompletion(cleanId),
    onSuccess: async () => {
      setConfirmOpen(false);
      toast.success('Đã xác nhận nghiệm thu đạt và đóng phiếu sự cố.');
      await invalidateTicket();
    },
    onError: async (err: unknown) => {
      const apiErr = err as Partial<ApiError> | undefined;
      setConfirmOpen(false);
      if (apiErr?.code === 'REPAIR_TICKET_AUTO_CLOSED') {
        await invalidateTicket();
        setFeedback({
          kind: 'err',
          text: 'Phiếu sự cố đã tự động đóng sau 5 ngày kể từ khi báo hoàn tất.',
        });
        return;
      }
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể xác nhận nghiệm thu.',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () =>
      repairTicketsApi.rejectCompletion(cleanId, {
        reason: rejectReason.trim(),
        attachments: reopenPreviews.map((p) => p.file),
      }),
    onSuccess: async () => {
      setReopenPreviews((prev) => {
        for (const p of prev) URL.revokeObjectURL(p.url);
        return [];
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      setRejectOpen(false);
      setRejectReason('');
      toast.success('Đã gửi phản hồi chưa đạt và mở lại phiếu sự cố.');
      await invalidateTicket();
    },
    onError: async (err: unknown) => {
      const apiErr = err as Partial<ApiError> | undefined;
      if (apiErr?.code === 'REPAIR_TICKET_AUTO_CLOSED') {
        setRejectOpen(false);
        await invalidateTicket();
        setFeedback({
          kind: 'err',
          text: 'Phiếu sự cố đã tự động đóng sau 5 ngày nên không thể mở lại.',
        });
        return;
      }
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể mở lại phiếu sự cố.',
      });
    },
  });

  const handlePickReopenFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length === 0) return;
    if (reopenPreviews.length + picked.length > 3) {
      setFeedback({ kind: 'err', text: 'Chỉ được đính kèm tối đa 3 ảnh bằng chứng mở lại.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    for (const file of picked) {
      const err = validateSingleImageFile(file, 'Ảnh bằng chứng mở lại');
      if (err) {
        setFeedback({ kind: 'err', text: err });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }
    setFeedback(null);
    setReopenPreviews((prev) => [
      ...prev,
      ...picked.map((file, idx) => ({
        key: `${Date.now()}-${idx}-${file.name}`,
        file,
        url: URL.createObjectURL(file),
      })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (detailQuery.isLoading && !ticket) {
    return <div className="h-96 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />;
  }

  if (!ticket) {
    return (
      <EmptyState
        title="Không tìm thấy phiếu sự cố"
        description={(detailQuery.error as Error)?.message || 'Bạn không có quyền truy cập phiếu sự cố này.'}
        actionElement={
          <Link to={ROUTES.INCIDENTS} className="text-xs font-semibold text-brand-600 hover:underline">
            Quay lại danh sách sự cố
          </Link>
        }
      />
    );
  }

  const isTenant = user?.role === 'tenant';
  const isInspectBusy = confirmMutation.isPending || rejectMutation.isPending;
  const canInspectCommonArea = ticket.room !== null || ticket.createdBy.id === user?.id;
  const canInspect =
    Boolean(isTenant) &&
    ticket.status === 'AWAITING_CONFIRMATION' &&
    canInspectCommonArea;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={ROUTES.INCIDENTS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh sách sự cố
        </Link>
      </div>

      {feedback && feedback.kind === 'err' && (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft p-3.5 text-xs sm:text-sm font-medium text-danger"
        >
          {feedback.text}
        </div>
      )}

      <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-text-primary">
              {ticket.title}
            </h1>
            <p className="text-xs sm:text-sm text-text-muted">
              {ticket.room ? `Phòng ${ticket.room.roomCode}` : 'Khu vực chung'} ·{' '}
              {ticket.property.name} · Ưu tiên: {getRepairPriorityLabelVi(ticket.priority)}
            </p>
          </div>
          <span className={`rounded-pill border px-3 py-1 text-xs font-semibold ${STATUS_BADGE_CLASSES[ticket.status]}`}>
            {getRepairStatusLabelVi(ticket.status)}
          </span>
        </div>

        <p className="text-sm text-text-secondary whitespace-pre-line">{ticket.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg bg-surface-muted/60 p-4 text-xs">
          <div>
            <p className="text-text-muted">Ngày gửi</p>
            <p className="font-semibold text-text-primary">{formatIctDateTime(ticket.createdAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Lịch hẹn xử lý</p>
            <p className="font-semibold text-text-primary">{formatIctDateTime(ticket.scheduledAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Hoàn tất lúc</p>
            <p className="font-semibold text-text-primary">{formatIctDateTime(ticket.completedAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Chi phí sửa chữa</p>
            <p className="font-semibold text-text-primary">
              {ticket.repairCost !== null
                ? `${formatVndAmount(ticket.repairCost)} (${ticket.costBearer === 'TENANT' ? 'Người thuê chịu' : 'Chủ trọ chịu'})`
                : 'Chưa ghi nhận'}
            </p>
          </div>
        </div>

        {ticket.resolutionPlan && (
          <div className="rounded-lg border border-brand-200 bg-brand-50/60 p-3.5 text-xs sm:text-sm text-text-primary">
            <strong>Phương án xử lý của chủ trọ:</strong> {ticket.resolutionPlan}
          </div>
        )}

        {canShowBilledInvoiceLink && ticket.billedInvoiceId && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs">
            <span className="flex items-center gap-2 font-medium text-text-primary">
              <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Chi phí sửa chữa đã được đưa vào hóa đơn.
            </span>
            <Link
              to={ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(ticket.billedInvoiceId))}
              className="font-semibold text-brand-700 hover:underline"
            >
              Xem hóa đơn đã tính phí →
            </Link>
          </div>
        )}

        {ticket.canEscalateToComplaint && isTenant && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-soft p-3.5 text-xs">
            <span className="flex items-center gap-2 font-medium text-danger">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Sự cố đã ở trạng thái chờ tiếp nhận hơn 72 giờ. Bạn có thể gửi khiếu nại lên quản trị viên.
            </span>
            <Link
              to={`${ROUTES.COMPLAINTS}?create=1&originTicketId=${encodeURIComponent(ticket.id)}&reason=UNRESOLVED_REPAIR_72H`}
              className="font-semibold text-danger underline"
            >
              Khiếu nại sự cố quá hạn 72h
            </Link>
          </div>
        )}
      </section>

      {canInspect && (
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading text-base font-bold text-text-primary">
              Nghiệm thu kết quả sửa chữa
            </h2>
            {ticket.autoCloseAt && (
              <p className="text-xs text-text-secondary">
                Hệ thống sẽ tự động đóng phiếu vào lúc <strong>{formatIctDateTime(ticket.autoCloseAt)}</strong> nếu không có phản hồi.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {!confirmOpen && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={isInspectBusy}
                onClick={() => {
                  setRejectOpen(false);
                  setConfirmOpen(true);
                }}
              >
                <CheckCircle2 className="h-4 w-4 mr-1" aria-hidden="true" />
                Xác nhận hoàn tất
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isInspectBusy}
              className="border-danger-border text-danger hover:bg-danger-soft"
              onClick={() => {
                setConfirmOpen(false);
                setRejectOpen((prev) => !prev);
              }}
            >
              Chưa đạt / Mở lại
            </Button>
          </div>

          {confirmOpen && (
            <div className="rounded-lg border border-success-border bg-white p-3.5 text-xs space-y-2">
              <p className="font-medium text-text-primary">
                Xác nhận chủ trọ đã sửa chữa đạt yêu cầu và đóng phiếu sự cố này?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isInspectBusy}
                  onClick={() => setConfirmOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={confirmMutation.isPending}
                  disabled={isInspectBusy}
                  onClick={() => confirmMutation.mutate()}
                >
                  Đồng ý đóng phiếu
                </Button>
              </div>
            </div>
          )}

          {rejectOpen && (
            <fieldset disabled={isInspectBusy} className="rounded-lg border border-danger-border bg-white p-4 space-y-3 text-xs disabled:opacity-70">
              <div className="space-y-1">
                <label className="block font-semibold text-text-primary">
                  Lý do chưa đạt nghiệm thu (10–1000 ký tự)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Mô tả chi tiết lỗi còn tồn tại sau khi sửa..."
                  className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-text-primary">
                  Ảnh bằng chứng mở lại (tùy chọn 0–3 ảnh · JPEG/PNG/WebP · tối đa 5 MiB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePickReopenFiles}
                  className="block w-full text-xs file:mr-3 file:rounded-md file:border file:border-border-subtle file:bg-surface-muted file:px-3 file:py-1 file:text-xs file:font-semibold"
                />
                {reopenPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {reopenPreviews.map((p) => (
                      <div key={p.key} className="relative rounded-md overflow-hidden border border-border-subtle">
                        <img src={p.url} alt={p.file.name} className="h-20 w-full object-cover" />
                        <button
                          type="button"
                          aria-label="Xóa ảnh"
                          onClick={() => {
                            URL.revokeObjectURL(p.url);
                            setReopenPreviews((prev) => prev.filter((item) => item.key !== p.key));
                          }}
                          className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-danger cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" disabled={isInspectBusy} onClick={() => setRejectOpen(false)}>
                  Đóng
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isInspectBusy}
                  isLoading={rejectMutation.isPending}
                  className="border-danger-border bg-danger text-white hover:bg-danger/90"
                  onClick={() => {
                    const err = validateRepairRejectForm(
                      rejectReason,
                      reopenPreviews.map((p) => p.file),
                    );
                    if (err) {
                      setFeedback({ kind: 'err', text: err });
                      return;
                    }
                    setFeedback(null);
                    rejectMutation.mutate();
                  }}
                >
                  Gửi yêu cầu mở lại
                </Button>
              </div>
            </fieldset>
          )}
        </section>
      )}

      {isTenant && ticket.status === 'AWAITING_CONFIRMATION' && !canInspectCommonArea && (
        <p className="rounded-lg border border-border-subtle bg-surface-muted p-3 text-xs text-text-secondary">
          Với sự cố khu vực chung, chỉ chính người gửi báo cáo mới có quyền xác nhận hoặc mở lại phiếu.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 space-y-3 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">Ảnh hiện trạng ban đầu</h2>
          {renderGallery(ticket.attachmentsByStage.INITIAL, 'Không có ảnh ban đầu.')}
        </section>
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 space-y-3 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">Ảnh hoàn tất sửa chữa</h2>
          {renderGallery(ticket.attachmentsByStage.COMPLETION, 'Chủ trọ chưa tải ảnh hoàn tất.')}
        </section>
      </div>

      {ticket.attachmentsByStage.REOPEN_EVIDENCE.length > 0 && (
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 space-y-3 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">Ảnh bằng chứng mở lại</h2>
          {renderGallery(ticket.attachmentsByStage.REOPEN_EVIDENCE, '')}
        </section>
      )}

      {ticket.reopenHistory.length > 0 && (
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 space-y-3 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">Lịch sử mở lại ({ticket.reopenHistory.length})</h2>
          <ul className="space-y-2 text-xs">
            {ticket.reopenHistory.map((item, index) => (
              <li key={`${item.reopenedAt}-${index}`} className="rounded-lg border border-border-subtle p-3">
                <p className="font-semibold text-text-primary">{formatIctDateTime(item.reopenedAt)}</p>
                <p className="text-text-secondary mt-0.5">{item.reason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default IncidentDetailFeature;
