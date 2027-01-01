import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';

import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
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
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { terminationLiquidationKeys } from '@/features/termination-liquidation/hooks/terminationLiquidationKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidHttpUrl } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';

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
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [confirmedInput, setConfirmedInput] = useState('');
  const [rejectingProofId, setRejectingProofId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const prefilledProofIdRef = useRef<string | null>(null);
  const activeInvoiceIdRef = useRef<string | null>(invoiceId);
  activeInvoiceIdRef.current = invoiceId;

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
    setConfirmedInput('');
    setRejectingProofId(null);
    setRejectReason('');
    setConfirmCancelOpen(false);
    setCancelReason('');
    setActionError(null);
    prefilledProofIdRef.current = null;
  }, [invoiceId]);

  useEffect(() => {
    if (!pendingProof) return;
    if (prefilledProofIdRef.current === pendingProof.id) return;
    prefilledProofIdRef.current = pendingProof.id;
    setConfirmedInput(String(pendingProof.amountReported));
  }, [pendingProof]);

  const invalidateAll = async (targetInvoiceId: string, paid = false) => {
    const tasks: Array<Promise<unknown>> = [
      queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, targetInvoiceId),
      }),
      queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
      queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.debtsAll(userId) }),
      queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId) }),
      queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.debtDetail(userId, targetInvoiceId),
      }),
      queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.proofs(userId, targetInvoiceId),
      }),
    ];
    if (paid) {
      tasks.push(
        queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.user(userId) }),
        queryClient.invalidateQueries({ queryKey: terminationLiquidationKeys.user(userId) }),
        queryClient.invalidateQueries({ queryKey: residenceReportKeys.user(userId) }),
      );
    }
    await Promise.all(tasks);
    onChanged?.();
  };

  const confirmProofMutation = useMutation({
    mutationFn: async (vars: { proofId: string; targetInvoiceId: string; confirmedAmount: number }) => {
      return invoicePaymentsDebtsApi.confirmPaymentProof(vars.proofId, {
        confirmedAmount: vars.confirmedAmount,
      });
    },
    onSuccess: async (result, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(null);
        toast.success('Đã xác nhận biên nhận thanh toán.');
        prefilledProofIdRef.current = null;
      }
      await invalidateAll(vars.targetInvoiceId, result.invoice.status === 'PAID');
    },
    onError: (err: Error, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(err.message);
      }
    },
  });

  const rejectProofMutation = useMutation({
    mutationFn: (vars: { proofId: string; targetInvoiceId: string; reason: string }) =>
      invoicePaymentsDebtsApi.rejectPaymentProof(vars.proofId, {
        rejectionReason: vars.reason,
      }),
    onSuccess: async (_result, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(null);
        toast.success('Đã từ chối biên nhận thanh toán.');
        setRejectingProofId(null);
        setRejectReason('');
        prefilledProofIdRef.current = null;
      }
      await invalidateAll(vars.targetInvoiceId);
    },
    onError: (err: Error, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(err.message);
      }
    },
  });

  const issueMutation = useMutation({
    mutationFn: (targetInvoiceId: string) => metersInvoicesApi.issueInvoice(targetInvoiceId),
    onSuccess: async (_result, targetInvoiceId) => {
      if (activeInvoiceIdRef.current === targetInvoiceId) {
        setActionError(null);
        toast.success('Đã phát hành hóa đơn và gửi thông báo tới người thuê.');
      }
      await invalidateAll(targetInvoiceId);
    },
    onError: (err: Error, targetInvoiceId) => {
      if (activeInvoiceIdRef.current === targetInvoiceId) {
        setActionError(err.message);
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (vars: { targetInvoiceId: string; reason: string }) =>
      metersInvoicesApi.cancelInvoice(vars.targetInvoiceId, {
        cancelledReason: vars.reason,
      }),
    onSuccess: async (_result, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(null);
        toast.success('Đã hủy hóa đơn.');
        setConfirmCancelOpen(false);
        setCancelReason('');
      }
      await invalidateAll(vars.targetInvoiceId);
    },
    onError: (err: Error, vars) => {
      if (activeInvoiceIdRef.current === vars.targetInvoiceId) {
        setActionError(err.message);
      }
    },
  });

  const isAnyMutating =
    confirmProofMutation.isPending ||
    rejectProofMutation.isPending ||
    issueMutation.isPending ||
    cancelMutation.isPending;

  useEffect(() => {
    if (!invoiceId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isAnyMutating) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoiceId, isAnyMutating, onClose]);

  if (!invoiceId) return null;

  const breakdown = invoice ? computeInvoiceBreakdown(invoice) : null;
  const canIssue = invoice?.status === 'DRAFT' && invoice.invoiceType !== 'LIQUIDATION';
  const canCancel =
    invoice &&
    invoice.invoiceType !== 'LIQUIDATION' &&
    Number(invoice.paidAmount || 0) === 0 &&
    !pendingProof &&
    (invoice.status === 'DRAFT' || invoice.status === 'ISSUED');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết & đối soát hóa đơn"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isAnyMutating) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/40 p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[12px] border border-border-subtle bg-white p-6 shadow-soft-lg space-y-5 [&_h3]:mb-2.5 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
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
            disabled={isAnyMutating}
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="rounded-lg p-1.5 text-text-muted hover:bg-canvas cursor-pointer disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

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
        {detailQuery.isError && invoice && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning-border bg-warning-soft p-3 text-xs text-text-primary">
            <span>Chưa thể làm mới chi tiết hóa đơn mới nhất. Đang hiển thị dữ liệu cũ.</span>
            <Button type="button" variant="outline" size="sm" onClick={() => void detailQuery.refetch()}>
              Thử lại
            </Button>
          </div>
        )}

        {invoice && breakdown && (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="text-[11px] text-text-muted">Hạn thanh toán</p>
                <p className="mt-1 font-heading font-bold tabular-nums text-text-primary">
                  {formatVnDate(invoice.dueAt)}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="text-[11px] text-text-muted">Tổng gốc + Nợ cũ</p>
                <p className="mt-1 font-heading font-bold tabular-nums text-text-primary">
                  {formatVnd(invoice.totalAmount)}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <p className="text-[11px] text-text-muted">Phạt quá hạn</p>
                <p
                  className={`mt-1 font-heading font-bold tabular-nums ${
                    breakdown.lateFee > 0 ? 'text-danger' : 'text-text-primary'
                  }`}
                >
                  {formatVnd(breakdown.lateFee)}
                </p>
              </div>
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 px-3.5 py-2.5">
                <p className="text-[11px] text-brand-600">Còn lại</p>
                <p className="mt-1 font-heading font-bold tabular-nums text-brand-600">
                  {formatVnd(breakdown.remainingAmount)}
                </p>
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
                        {Boolean(proof.proofUrl) && isValidHttpUrl(proof.proofUrl) && (
                          <a
                            href={proof.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-brand-600 hover:underline"
                          >
                            Xem ảnh biên nhận
                          </a>
                        )}
                      </div>
                      <p className="text-text-muted">Nộp lúc: {formatVnDateTime(proof.submittedAt)}</p>
                      {proof.rejectionReason && (
                        <p className="text-danger">Lý do từ chối: {proof.rejectionReason}</p>
                      )}

                      {proof.status === 'PENDING' && (
                        <fieldset disabled={isAnyMutating} className="space-y-3 border-t border-border-subtle pt-3 disabled:opacity-70">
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
                              disabled={isAnyMutating}
                              isLoading={confirmProofMutation.isPending}
                              onClick={() => {
                                const amountErr = validatePartialProofAmount(
                                  confirmedInput,
                                  breakdown.remainingAmount,
                                );
                                if (amountErr) {
                                  setActionError(amountErr);
                                  return;
                                }
                                confirmProofMutation.mutate({
                                  proofId: proof.id,
                                  targetInvoiceId: invoice.id,
                                  confirmedAmount: Number(confirmedInput.trim()),
                                });
                              }}
                            >
                              Xác nhận thu tiền
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isAnyMutating}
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
                                  disabled={isAnyMutating}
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
                                  disabled={isAnyMutating}
                                  isLoading={rejectProofMutation.isPending}
                                  className="border-danger-border bg-danger text-white hover:bg-danger/90"
                                  onClick={() => {
                                    if (rejectReason.trim().length < 5) {
                                      setActionError('Lý do từ chối cần tối thiểu 5 ký tự.');
                                      return;
                                    }
                                    rejectProofMutation.mutate({
                                      proofId: proof.id,
                                      targetInvoiceId: invoice.id,
                                      reason: rejectReason.trim(),
                                    });
                                  }}
                                >
                                  Xác nhận từ chối
                                </Button>
                              </div>
                            </div>
                          )}
                        </fieldset>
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
                      disabled={isAnyMutating}
                      isLoading={issueMutation.isPending}
                      onClick={() => issueMutation.mutate(invoice.id)}
                    >
                      Phát hành hóa đơn
                    </Button>
                  )}
                  {canCancel && !confirmCancelOpen && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isAnyMutating}
                      className="border-danger-border text-danger hover:bg-danger-soft"
                      onClick={() => setConfirmCancelOpen(true)}
                    >
                      Hủy hóa đơn
                    </Button>
                  )}
                </div>

                {confirmCancelOpen && (
                  <fieldset disabled={isAnyMutating} className="space-y-2 rounded-xl border border-danger-border bg-danger-soft/50 p-3 text-xs disabled:opacity-70">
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
                        disabled={isAnyMutating}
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
                        disabled={isAnyMutating}
                        isLoading={cancelMutation.isPending}
                        className="border-danger-border bg-danger text-white hover:bg-danger/90"
                        onClick={() => {
                          if (cancelReason.trim().length < 3) {
                            setActionError('Lý do hủy cần tối thiểu 3 ký tự.');
                            return;
                          }
                          cancelMutation.mutate({
                            targetInvoiceId: invoice.id,
                            reason: cancelReason.trim(),
                          });
                        }}
                      >
                        Đồng ý hủy
                      </Button>
                    </div>
                  </fieldset>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
