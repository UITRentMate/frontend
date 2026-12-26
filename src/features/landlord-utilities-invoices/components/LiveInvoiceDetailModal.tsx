import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';

import { invoicePaymentsDebtsApi } from '@/features/invoice-payments-debts/api/invoicePaymentsDebtsApi';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import type { PaymentProofStatus } from '@/features/invoice-payments-debts/types';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import {
  computeInvoiceBreakdown,
  formatBillingMonthVi,
  formatVnDate,
  formatVnDateTime,
  formatVnd,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
  getPaymentProofStatusLabelVi,
  validatePartialProofAmount,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';

import Button from '@/components/ui/Button';

import type { LiveInvoiceDetailModalProps } from '../types';

const PROOF_BADGE_CLASSES: Readonly<Record<PaymentProofStatus, string>> = {
  PENDING: 'bg-warning-soft text-warning-text border-warning-border',
  CONFIRMED: 'bg-success-soft text-success-text border-success-border',
  REJECTED: 'bg-danger-soft text-danger border-danger-border',
};

export const LiveInvoiceDetailModal: React.FC<LiveInvoiceDetailModalProps> = ({
  invoiceId,
  onClose,
  onChanged,
}) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [confirmedInput, setConfirmedInput] = useState('');
  const [rejectingProofId, setRejectingProofId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const prefilledProofIdRef = useRef<string | null>(null);

  const detailQuery = useQuery({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, invoiceId ?? ''),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(invoiceId!, signal),
    enabled: Boolean(user?.id && invoiceId),
    refetchOnWindowFocus: false,
    staleTime: 15_000,
  });

  const invoice = detailQuery.data;
  const pendingProof = invoice?.paymentProofs.find((p) => p.status === 'PENDING') ?? null;

  useEffect(() => {
    setRejectingProofId(null);
    setRejectReason('');
    setConfirmCancelOpen(false);
    setCancelReason('');
    setActionError(null);
    setActionNotice(null);
    prefilledProofIdRef.current = null;
  }, [invoiceId]);

  useEffect(() => {
    if (!invoiceId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoiceId, onClose]);

  useEffect(() => {
    if (!pendingProof) return;
    if (prefilledProofIdRef.current === pendingProof.id) return;
    prefilledProofIdRef.current = pendingProof.id;
    setConfirmedInput(String(pendingProof.amountReported));
  }, [pendingProof]);

  const invalidateAll = async () => {
    await Promise.all([
      invoiceId
        ? queryClient.invalidateQueries({
            queryKey: metersInvoicesKeys.invoiceDetail(userId, invoiceId),
          })
        : Promise.resolve(),
      queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
      queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.debtsAll(userId) }),
      queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId) }),
    ]);
    onChanged?.();
  };

  const confirmProofMutation = useMutation({
    mutationFn: async (proofId: string) => {
      if (!invoice) {
        throw new Error('Chưa tải xong thông tin hóa đơn.');
      }
      const currentBreakdown = computeInvoiceBreakdown(invoice);
      const amountErr = validatePartialProofAmount(confirmedInput, currentBreakdown.remainingAmount);
      if (amountErr) {
        throw new Error(amountErr);
      }
      return invoicePaymentsDebtsApi.confirmPaymentProof(proofId, {
        confirmedAmount: Number(confirmedInput.trim()),
      });
    },
    onSuccess: async () => {
      setActionError(null);
      setActionNotice('Đã xác nhận biên nhận thanh toán.');
      prefilledProofIdRef.current = null;
      await invalidateAll();
    },
    onError: (err: Error) => {
      setActionNotice(null);
      setActionError(err.message);
    },
  });

  const rejectProofMutation = useMutation({
    mutationFn: (proofId: string) =>
      invoicePaymentsDebtsApi.rejectPaymentProof(proofId, {
        rejectionReason: rejectReason.trim(),
      }),
    onSuccess: async () => {
      setActionError(null);
      setActionNotice('Đã từ chối biên nhận thanh toán.');
      setRejectingProofId(null);
      setRejectReason('');
      prefilledProofIdRef.current = null;
      await invalidateAll();
    },
    onError: (err: Error) => {
      setActionNotice(null);
      setActionError(err.message);
    },
  });

  const issueMutation = useMutation({
    mutationFn: () => metersInvoicesApi.issueInvoice(invoiceId!),
    onSuccess: async () => {
      setActionError(null);
      setActionNotice('Đã phát hành hóa đơn và gửi thông báo tới người thuê.');
      await invalidateAll();
    },
    onError: (err: Error) => {
      setActionNotice(null);
      setActionError(err.message);
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () =>
      metersInvoicesApi.cancelInvoice(invoiceId!, {
        cancelledReason: cancelReason.trim(),
      }),
    onSuccess: async () => {
      setActionError(null);
      setActionNotice('Đã hủy hóa đơn.');
      setConfirmCancelOpen(false);
      setCancelReason('');
      await invalidateAll();
    },
    onError: (err: Error) => {
      setActionNotice(null);
      setActionError(err.message);
    },
  });

  if (!invoiceId) return null;

  const breakdown = invoice ? computeInvoiceBreakdown(invoice) : null;
  const canIssue = invoice?.status === 'DRAFT' && invoice.invoiceType !== 'LIQUIDATION';
  const canCancel =
    invoice &&
    invoice.invoiceType !== 'LIQUIDATION' &&
    invoice.paidAmount === 0 &&
    !pendingProof &&
    (invoice.status === 'DRAFT' || invoice.status === 'ISSUED');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết & đối soát hóa đơn"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary">
              Chi tiết &amp; đối soát hóa đơn
            </h2>
            {invoice && (
              <p className="text-xs text-text-muted mt-0.5">
                {getInvoiceTypeLabelVi(invoice.invoiceType)} · Kỳ{' '}
                {formatBillingMonthVi(invoice.billingMonth)} ·{' '}
                {getInvoiceStatusLabelVi(invoice.status)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="rounded-lg p-1.5 text-text-muted hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {actionNotice && (
          <p role="status" className="rounded-lg border border-success-border bg-success-soft p-3 text-xs font-medium text-success-text">
            {actionNotice}
          </p>
        )}
        {actionError && (
          <p role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger">
            {actionError}
          </p>
        )}

        {detailQuery.isLoading && !invoice && (
          <p className="py-8 text-center text-sm text-text-muted">Đang tải chi tiết hóa đơn...</p>
        )}
        {detailQuery.isError && !invoice && (
          <p role="alert" className="py-6 text-center text-sm text-danger">
            {(detailQuery.error as Error)?.message ?? 'Không thể tải chi tiết hóa đơn.'}
          </p>
        )}

        {invoice && breakdown && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-surface-muted/60 p-4 text-xs">
              <div>
                <p className="text-text-muted">Hạn thanh toán</p>
                <p className="font-semibold text-text-primary">{formatVnDate(invoice.dueAt)}</p>
              </div>
              <div>
                <p className="text-text-muted">Tổng gốc + Nợ cũ</p>
                <p className="font-semibold text-text-primary">{formatVnd(invoice.totalAmount)}</p>
              </div>
              <div>
                <p className="text-text-muted">Phạt quá hạn</p>
                <p className={`font-semibold ${breakdown.lateFee > 0 ? 'text-danger' : 'text-text-primary'}`}>
                  {formatVnd(breakdown.lateFee)}
                </p>
              </div>
              <div>
                <p className="text-text-muted">Còn lại</p>
                <p className="font-bold text-brand-700">{formatVnd(breakdown.remainingAmount)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-text-primary">Khoản mục ({invoice.items.length})</h3>
              <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle text-xs">
                {invoice.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 p-3">
                    <span className="text-text-primary">{item.description}</span>
                    <span className="font-semibold text-text-primary shrink-0">
                      {formatVnd(item.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-text-primary">
                Biên nhận thanh toán ({invoice.paymentProofs.length})
              </h3>
              {invoice.paymentProofs.length === 0 ? (
                <p className="text-xs text-text-muted">Người thuê chưa nộp biên nhận nào.</p>
              ) : (
                <ul className="space-y-3">
                  {invoice.paymentProofs.map((proof) => (
                    <li
                      key={proof.id}
                      className="rounded-xl border border-border-subtle p-4 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-pill text-[11px] font-semibold border ${PROOF_BADGE_CLASSES[proof.status]}`}>
                            {getPaymentProofStatusLabelVi(proof.status)}
                          </span>
                          <span className="font-bold text-text-primary">
                            Báo chuyển: {formatVnd(proof.amountReported)}
                          </span>
                          {proof.confirmedAmount !== null && (
                            <span className="font-semibold text-success-text">
                              · Xác nhận: {formatVnd(proof.confirmedAmount)}
                            </span>
                          )}
                        </div>
                        <a
                          href={proof.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-brand-600 hover:underline"
                        >
                          Xem ảnh biên nhận
                        </a>
                      </div>
                      <p className="text-text-muted">Nộp lúc: {formatVnDateTime(proof.submittedAt)}</p>
                      {proof.rejectionReason && (
                        <p className="text-danger">Lý do từ chối: {proof.rejectionReason}</p>
                      )}

                      {proof.status === 'PENDING' && (
                        <div className="space-y-3 border-t border-border-subtle pt-3">
                          <div className="flex flex-wrap items-end gap-2">
                            <div className="space-y-1 flex-1 min-w-[160px]">
                              <label className="block text-[11px] font-semibold text-text-primary">
                                Số tiền thực nhận (cho phép thu một phần)
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={confirmedInput}
                                onChange={(e) => setConfirmedInput(e.target.value)}
                                className="w-full rounded-md border border-border-subtle px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              isLoading={confirmProofMutation.isPending}
                              onClick={() => confirmProofMutation.mutate(proof.id)}
                            >
                              Xác nhận thu tiền
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setRejectingProofId((prev) => (prev === proof.id ? null : proof.id))
                              }
                            >
                              Từ chối
                            </Button>
                          </div>

                          {rejectingProofId === proof.id && (
                            <div className="space-y-2 rounded-lg bg-danger-soft/50 p-3">
                              <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                rows={2}
                                maxLength={500}
                                placeholder="Nhập lý do từ chối (5–500 ký tự)..."
                                className="w-full rounded-md border border-danger-border bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-danger"
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setRejectingProofId(null);
                                    setRejectReason('');
                                  }}
                                >
                                  Hủy
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  isLoading={rejectProofMutation.isPending}
                                  className="border-danger-border bg-danger text-white hover:bg-danger/90"
                                  onClick={() => {
                                    if (rejectReason.trim().length < 5) {
                                      setActionError('Lý do từ chối cần tối thiểu 5 ký tự.');
                                      return;
                                    }
                                    rejectProofMutation.mutate(proof.id);
                                  }}
                                >
                                  Xác nhận từ chối
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {(canIssue || canCancel) && (
              <div className="border-t border-border-subtle pt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {canIssue && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={issueMutation.isPending}
                      onClick={() => issueMutation.mutate()}
                    >
                      Phát hành hóa đơn
                    </Button>
                  )}
                  {canCancel && !confirmCancelOpen && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-danger-border text-danger hover:bg-danger-soft"
                      onClick={() => setConfirmCancelOpen(true)}
                    >
                      Hủy hóa đơn
                    </Button>
                  )}
                </div>

                {confirmCancelOpen && (
                  <div className="space-y-2 rounded-xl border border-danger-border bg-danger-soft/50 p-3 text-xs">
                    <p className="font-semibold text-danger">
                      Xác nhận hủy hóa đơn này (không thể hoàn tác):
                    </p>
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      maxLength={1000}
                      placeholder="Nhập lý do hủy (tối thiểu 3 ký tự)..."
                      className="w-full rounded-md border border-danger-border bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-danger"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setConfirmCancelOpen(false);
                          setCancelReason('');
                        }}
                      >
                        Đóng
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        isLoading={cancelMutation.isPending}
                        className="border-danger-border bg-danger text-white hover:bg-danger/90"
                        onClick={() => {
                          if (cancelReason.trim().length < 3) {
                            setActionError('Lý do hủy cần tối thiểu 3 ký tự.');
                            return;
                          }
                          cancelMutation.mutate();
                        }}
                      >
                        Đồng ý hủy
                      </Button>
                    </div>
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
