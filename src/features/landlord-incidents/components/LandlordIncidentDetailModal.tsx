import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, FileText, Trash2, Upload, User, X } from 'lucide-react';

import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import type {
  RepairCostBearer,
  RepairTicketStatus,
} from '@/features/repair-tickets/types';
import {
  formatIctDateTime,
  formatVndAmount,
  getRepairPriorityLabelVi,
  getRepairStatusLabelVi,
  toIsoWithIctOffset,
  validateRepairAcceptForm,
  validateRepairCompleteForm,
  validateSingleImageFile,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { isValidHttpUrl } from '@/utils/contractValidators';
import { formatVndInput, sanitizeVndDigits } from '@/utils/formatCurrency';

import { Button, useToast } from '@/components/ui';

import type {
  LandlordIncidentDetailModalProps,
  LandlordIncidentPreviewItem,
} from '../types';

const STATUS_BADGE_CLASSES: Readonly<Record<RepairTicketStatus, string>> = {
  OPEN: 'border-warning-border bg-warning-soft text-warning-text',
  IN_PROGRESS: 'border-brand-200 bg-brand-50 text-brand-700',
  AWAITING_CONFIRMATION: 'border-brand-200 bg-brand-50 text-brand-700',
  CLOSED: 'border-border-subtle bg-surface-muted text-text-secondary',
};

const CONFLICT_ERROR_CODES = new Set([
  'REPAIR_TICKET_INVALID_STATUS',
  'REPAIR_TICKET_ALREADY_CLOSED',
  'REPAIR_TICKET_AUTO_CLOSED',
]);

export const LandlordIncidentDetailModal: React.FC<LandlordIncidentDetailModalProps> = ({
  ticketId,
  onClose,
}) => {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [resolutionPlan, setResolutionPlan] = useState('');
  const [scheduledLocal, setScheduledLocal] = useState('');
  const [repairCost, setRepairCost] = useState('');
  const [costBearer, setCostBearer] = useState<RepairCostBearer | ''>('');
  const [previews, setPreviews] = useState<LandlordIncidentPreviewItem[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    previewUrlsRef.current = previews.map((p) => p.url);
  }, [previews]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    setResolutionPlan('');
    setScheduledLocal('');
    setRepairCost('');
    setCostBearer('');
    setFeedback(null);
    setPreviews((prev) => {
      for (const p of prev) URL.revokeObjectURL(p.url);
      return [];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [ticketId]);

  const detailQuery = useQuery({
    queryKey: repairTicketKeys.detail(userId, ticketId ?? ''),
    queryFn: ({ signal }) => repairTicketsApi.getDetail(ticketId!, signal),
    enabled: Boolean(user?.id && ticketId),
    refetchOnWindowFocus: false,
    staleTime: 15_000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) return false;
      return failureCount < 1;
    },
  });

  const invalidateAll = async () => {
    await Promise.all([
      ticketId
        ? queryClient.invalidateQueries({ queryKey: repairTicketKeys.detail(userId, ticketId) })
        : Promise.resolve(),
      queryClient.invalidateQueries({ queryKey: repairTicketKeys.lists(userId) }),
    ]);
  };

  const acceptMutation = useMutation({
    mutationFn: () => {
      const iso = toIsoWithIctOffset(scheduledLocal);
      if (!iso) throw new Error('Thời gian dự kiến sửa chữa không hợp lệ.');
      return repairTicketsApi.accept(ticketId!, {
        resolutionPlan: resolutionPlan.trim(),
        scheduledAt: iso,
      });
    },
    onSuccess: async () => {
      toast.success('Đã tiếp nhận phiếu sự cố và gửi lịch hẹn tới người thuê.');
      setResolutionPlan('');
      setScheduledLocal('');
      await invalidateAll();
    },
    onError: async (err: unknown) => {
      const apiErr = err as Partial<ApiError> | undefined;
      if (apiErr?.code && CONFLICT_ERROR_CODES.has(apiErr.code)) {
        await invalidateAll();
      }
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể tiếp nhận phiếu sự cố.',
      });
    },
  });

  const completeMutation = useMutation({
    mutationFn: () =>
      repairTicketsApi.complete(ticketId!, {
        attachments: previews.map((p) => p.file),
        ...(repairCost.trim() !== '' && costBearer !== ''
          ? { repairCost: Number(repairCost.trim()), costBearer }
          : {}),
      }),
    onSuccess: async () => {
      setPreviews((prev) => {
        for (const p of prev) URL.revokeObjectURL(p.url);
        return [];
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      setRepairCost('');
      setCostBearer('');
      toast.success(
        'Đã báo hoàn tất sửa chữa. Chờ người thuê nghiệm thu (tự đóng sau 5 ngày).',
      );
      await invalidateAll();
    },
    onError: async (err: unknown) => {
      const apiErr = err as Partial<ApiError> | undefined;
      if (apiErr?.code && CONFLICT_ERROR_CODES.has(apiErr.code)) {
        await invalidateAll();
      }
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể báo hoàn tất sửa chữa.',
      });
    },
  });

  const isBusy = acceptMutation.isPending || completeMutation.isPending;
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const resolutionPlanId = useId();
  const scheduledLocalId = useId();
  const repairCostId = useId();
  const costBearerId = useId();
  const completionFilesId = useId();

  useDialogA11y(
    Boolean(ticketId),
    () => {
      if (!isBusy) onClose();
    },
    dialogRef,
  );

  if (!ticketId) return null;

  const ticket = detailQuery.data;

  const handlePickFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length === 0) return;
    if (previews.length + picked.length > 5) {
      setFeedback({ kind: 'err', text: 'Chỉ được đính kèm tối đa 5 ảnh hoàn tất sửa chữa.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    for (const file of picked) {
      const err = validateSingleImageFile(file, 'Ảnh hoàn tất');
      if (err) {
        setFeedback({ kind: 'err', text: err });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }
    setFeedback(null);
    setPreviews((prev) => [
      ...prev,
      ...picked.map((file, idx) => ({
        key: `${Date.now()}-${idx}-${file.name}`,
        file,
        url: URL.createObjectURL(file),
      })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/40 p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="modal-section-heading w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[12px] border border-border-subtle bg-white p-6 shadow-soft-lg space-y-5 outline-none"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <h2 id={titleId} className="font-heading text-lg font-bold text-text-primary">
              {ticket ? ticket.title : 'Chi tiết phiếu sự cố'}
            </h2>
            {ticket && (
              <p className="text-xs text-text-muted mt-0.5">
                {ticket.room ? `Phòng ${ticket.room.roomCode}` : 'Khu vực chung'} ·{' '}
                {ticket.property.name} · Ưu tiên: {getRepairPriorityLabelVi(ticket.priority)}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="rounded-lg p-1.5 text-text-muted hover:bg-canvas cursor-pointer disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {feedback && feedback.kind === 'err' && (
          <p
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger"
          >
            {feedback.text}
          </p>
        )}

        {detailQuery.isLoading && !ticket && (
          <p className="py-8 text-center text-sm text-text-muted">Đang tải chi tiết phiếu sự cố...</p>
        )}
        {detailQuery.isError && !ticket && (
          <p role="alert" className="py-6 text-center text-sm text-danger">
            {(detailQuery.error as Error)?.message ?? 'Không thể tải chi tiết phiếu sự cố.'}
          </p>
        )}

        {ticket && (
          <>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="text-[11px] text-text-muted">Trạng thái</p>
                <span className={`mt-1 inline-block rounded-pill border px-2.5 py-0.5 font-semibold ${STATUS_BADGE_CLASSES[ticket.status]}`}>
                  {getRepairStatusLabelVi(ticket.status)}
                </span>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <User className="size-3.5 shrink-0" aria-hidden="true" />
                  Người báo
                </p>
                <p className="mt-1 font-semibold text-text-primary">{ticket.createdBy.fullName}</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                  Ngày gửi
                </p>
                <p className="mt-1 font-semibold tabular-nums text-text-primary">
                  {formatIctDateTime(ticket.createdAt)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-3">
              <p className="text-[11px] text-text-muted">Mô tả sự cố</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary whitespace-pre-line">
                {ticket.description}
              </p>
            </div>

            {ticket.billedInvoiceId && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50 p-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-text-primary">
                  <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Đã đưa vào hóa đơn tháng.
                </span>
                <Link
                  to={ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(ticket.billedInvoiceId))}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  Xem hóa đơn →
                </Link>
              </div>
            )}

            {ticket.attachmentsByStage.INITIAL.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-text-primary">Ảnh hiện trạng ban đầu</h3>
                <div className="grid grid-cols-3 gap-2">
                  {ticket.attachmentsByStage.INITIAL.filter(
                    (att) => Boolean(att.fileUrl) && isValidHttpUrl(att.fileUrl),
                  ).map((att) => (
                    <a key={att.id} href={att.fileUrl} target="_blank" rel="noopener noreferrer">
                      <img src={att.fileUrl} alt="Ảnh sự cố" className="h-24 w-full rounded-lg border border-border-subtle object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {ticket.latestRejectionReason && (
              <p className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger">
                <strong>Lý do người thuê mở lại gần nhất:</strong> {ticket.latestRejectionReason}
              </p>
            )}

            {ticket.status === 'OPEN' && (
              <fieldset disabled={isBusy} className="space-y-3 border-t border-border-subtle pt-4 disabled:opacity-70">
                <h3 className="text-sm font-bold text-text-primary">Tiếp nhận xử lý</h3>
                <div className="space-y-1">
                  <label htmlFor={resolutionPlanId} className="block text-xs font-semibold text-text-primary">
                    Phương án xử lý (5–1000 ký tự)
                  </label>
                  <textarea
                    id={resolutionPlanId}
                    rows={3}
                    maxLength={1000}
                    value={resolutionPlan}
                    onChange={(e) => setResolutionPlan(e.target.value)}
                    placeholder="Ví dụ: Gọi thợ kiểm tra và thay thế vòi sen mới..."
                    className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor={scheduledLocalId} className="block text-xs font-semibold text-text-primary">
                    Thời gian dự kiến sửa chữa (giờ Việt Nam)
                  </label>
                  <input
                    id={scheduledLocalId}
                    type="datetime-local"
                    value={scheduledLocal}
                    onChange={(e) => setScheduledLocal(e.target.value)}
                    className="rounded-lg border border-border-subtle px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={acceptMutation.isPending}
                    onClick={() => {
                      const err = validateRepairAcceptForm(resolutionPlan, scheduledLocal);
                      if (err) {
                        setFeedback({ kind: 'err', text: err });
                        return;
                      }
                      setFeedback(null);
                      acceptMutation.mutate();
                    }}
                  >
                    Xác nhận tiếp nhận
                  </Button>
                </div>
              </fieldset>
            )}

            {ticket.status === 'IN_PROGRESS' && (
              <fieldset disabled={isBusy} className="space-y-3 border-t border-border-subtle pt-4 disabled:opacity-70">
                <h3 className="text-sm font-bold text-text-primary">Báo hoàn tất sửa chữa</h3>
                {ticket.resolutionPlan && (
                  <p className="text-xs text-text-muted">Phương án đã chốt: {ticket.resolutionPlan}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor={repairCostId} className="block text-xs font-semibold text-text-primary">
                      Chi phí sửa chữa (tùy chọn, VNĐ)
                    </label>
                    <input
                      id={repairCostId}
                      type="text"
                      inputMode="numeric"
                      maxLength={15}
                      value={formatVndInput(repairCost)}
                      onChange={(e) => setRepairCost(sanitizeVndDigits(e.target.value))}
                      placeholder="Ví dụ: 250.000"
                      className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor={costBearerId} className="block text-xs font-semibold text-text-primary">
                      Bên chịu chi phí (bắt buộc nếu có chi phí)
                    </label>
                    <select
                      id={costBearerId}
                      value={costBearer}
                      onChange={(e) => setCostBearer(e.target.value as RepairCostBearer | '')}
                      className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
                    >
                      <option value="">-- Không ghi chi phí --</option>
                      <option value="LANDLORD">Chủ trọ chịu</option>
                      <option value="TENANT">Người thuê chịu (cộng vào hóa đơn tháng)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={completionFilesId} className="block text-xs font-semibold text-text-primary">
                    Ảnh sau khi hoàn tất (bắt buộc 1–5 ảnh · JPEG/PNG/WebP · tối đa 5 MiB)
                  </label>
                  <input
                    id={completionFilesId}
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePickFiles}
                    className="block w-full text-xs file:mr-3 file:rounded-md file:border file:border-border-subtle file:bg-surface-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  />
                  {previews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
                      {previews.map((p) => (
                        <div key={p.key} className="relative rounded-md overflow-hidden border border-border-subtle">
                          <img src={p.url} alt={p.file.name} className="h-20 w-full object-cover" />
                          <button
                            type="button"
                            aria-label="Xóa ảnh"
                            onClick={() => {
                              URL.revokeObjectURL(p.url);
                              setPreviews((prev) => prev.filter((item) => item.key !== p.key));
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

                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={completeMutation.isPending}
                    onClick={() => {
                      const err = validateRepairCompleteForm(
                        repairCost,
                        costBearer,
                        previews.map((p) => p.file),
                      );
                      if (err) {
                        setFeedback({ kind: 'err', text: err });
                        return;
                      }
                      setFeedback(null);
                      completeMutation.mutate();
                    }}
                  >
                    <Upload className="h-4 w-4 mr-1" aria-hidden="true" />
                    Báo hoàn tất
                  </Button>
                </div>
              </fieldset>
            )}

            {(ticket.status === 'AWAITING_CONFIRMATION' || ticket.status === 'CLOSED') && (
              <div className="space-y-2 border-t border-border-subtle pt-4 text-xs">
                <p className="text-text-secondary">
                  Chi phí ghi nhận:{' '}
                  <strong>
                    {ticket.repairCost !== null
                      ? `${formatVndAmount(ticket.repairCost)} (${ticket.costBearer === 'TENANT' ? 'Người thuê chịu' : 'Chủ trọ chịu'})`
                      : 'Không có'}
                  </strong>
                </p>
                {ticket.autoCloseAt && (
                  <p className="text-brand-700">
                    Tự động đóng vào lúc: <strong>{formatIctDateTime(ticket.autoCloseAt)}</strong>
                  </p>
                )}
                {ticket.attachmentsByStage.COMPLETION.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {ticket.attachmentsByStage.COMPLETION.filter(
                      (att) => Boolean(att.fileUrl) && isValidHttpUrl(att.fileUrl),
                    ).map((att) => (
                      <a key={att.id} href={att.fileUrl} target="_blank" rel="noopener noreferrer">
                        <img src={att.fileUrl} alt="Ảnh hoàn tất" className="h-24 w-full rounded-lg border border-border-subtle object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
