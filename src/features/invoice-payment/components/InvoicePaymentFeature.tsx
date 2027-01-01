import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Upload } from 'lucide-react';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { conversationsApi } from '@/features/conversations-api/api/conversationsApi';
import { invoicePaymentsDebtsApi } from '@/features/invoice-payments-debts/api/invoicePaymentsDebtsApi';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import type { PaymentProofStatus } from '@/features/invoice-payments-debts/types';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import {
  canSubmitInvoicePaymentProof,
  computeInvoiceBreakdown,
  formatBillingMonthVi,
  formatVnDate,
  formatVnDateTime,
  formatVnd,
  getInvoiceStatusLabelVi,
  getPaymentProofStatusLabelVi,
  resolveInvoiceViewerRole,
  validatePartialProofAmount,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { isValidHttpUrl } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import type { InvoicePaymentFeatureProps } from '../types';
import { InvoicePaymentSkeleton } from './InvoicePaymentSkeleton';

const MAX_PROOF_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const PROOF_BADGE_CLASSES: Readonly<Record<PaymentProofStatus, string>> = {
  PENDING: 'bg-warning-soft text-warning-text border-warning-border',
  CONFIRMED: 'bg-success-soft text-success-text border-success-border',
  REJECTED: 'bg-danger-soft text-danger border-danger-border',
};

export const InvoicePaymentFeature: React.FC<InvoicePaymentFeatureProps> = ({ invoiceId }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const cleanId = invoiceId.trim();

  const [amountInput, setAmountInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [openingChat, setOpeningChat] = useState(false);

  const prefilledInvoiceIdRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submitLockRef = useRef(false);

  const invoiceQuery = useQuery({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, cleanId),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(cleanId, signal),
    enabled: Boolean(user?.id && cleanId),
    refetchOnWindowFocus: false,
    staleTime: 30_000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) return false;
      return failureCount < 1;
    },
  });

  const invoice = invoiceQuery.data;
  const contractId = invoice?.contractId ?? '';

  const contractQuery = useQuery({
    queryKey: contractsDepositsKeys.detail(userId, contractId),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(contractId, signal),
    enabled: Boolean(user?.id && contractId),
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });

  const breakdown = useMemo(
    () => (invoice ? computeInvoiceBreakdown(invoice) : null),
    [invoice],
  );

  useEffect(() => {
    if (!invoice || !breakdown) return;
    if (prefilledInvoiceIdRef.current === invoice.id) return;
    prefilledInvoiceIdRef.current = invoice.id;
    setAmountInput(breakdown.remainingAmount > 0 ? String(breakdown.remainingAmount) : '');
  }, [invoice, breakdown]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const viewerRole = useMemo(
    () => resolveInvoiceViewerRole(user, contractQuery.data ?? null),
    [user, contractQuery.data],
  );

  const canSubmit = useMemo(
    () => (invoice ? canSubmitInvoicePaymentProof(invoice, viewerRole) : false),
    [invoice, viewerRole],
  );

  const clearSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      clearSelectedFile();
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setFormError('Chỉ hỗ trợ ảnh biên nhận định dạng JPEG, PNG hoặc WebP.');
      clearSelectedFile();
      return;
    }
    if (file.size <= 0) {
      setFormError('Tệp ảnh biên nhận bị rỗng hoặc không hợp lệ.');
      clearSelectedFile();
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setFormError('Dung lượng ảnh biên nhận tối đa là 5 MiB.');
      clearSelectedFile();
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFormError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!invoice || !breakdown) {
        throw new Error('Không tìm thấy dữ liệu hóa đơn.');
      }
      if (!selectedFile) {
        throw new Error('Vui lòng chọn ảnh biên nhận thanh toán.');
      }
      return invoicePaymentsDebtsApi.submitPaymentProof(invoice.id, {
        amountReported: amountInput.trim(),
        proof: selectedFile,
      });
    },
    onSuccess: async () => {
      clearSelectedFile();
      setFormError(null);
      setSuccessNotice('Đã gửi biên nhận thanh toán. Vui lòng chờ chủ trọ đối soát xác nhận.');
      prefilledInvoiceIdRef.current = null;
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.invoiceDetail(userId, cleanId),
        }),
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.invoices(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: invoicePaymentsDebtsKeys.debtsAll(userId),
        }),
      ]);
    },
    onSettled: () => {
      submitLockRef.current = false;
    },
    onError: (err: Error) => {
      setSuccessNotice(null);
      setFormError(err.message || 'Không thể gửi biên nhận thanh toán.');
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!invoice || !breakdown || !canSubmit || submitLockRef.current || submitMutation.isPending) {
      return;
    }
    setSuccessNotice(null);

    const amountErr = validatePartialProofAmount(amountInput, breakdown.remainingAmount);
    if (amountErr) {
      setFormError(amountErr);
      return;
    }
    if (!selectedFile) {
      setFormError('Vui lòng tải lên ảnh chụp biên nhận thanh toán.');
      return;
    }
    setFormError(null);
    submitLockRef.current = true;
    submitMutation.mutate();
  };

  const handleMessageLandlord = async () => {
    if (!invoice) return;
    setChatError(null);
    setOpeningChat(true);
    try {
      const conv = await conversationsApi.openConversation({
        relatedType: 'CONTRACT',
        relatedId: invoice.contractId,
      });
      navigate(ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(conv.id)));
    } catch {
      setChatError('Chưa mở được kênh chat trực tiếp. Bạn có thể bấm "Mở hộp thư Tin nhắn" bên cạnh để trao đổi với chủ trọ.');
    } finally {
      setOpeningChat(false);
    }
  };

  if (invoiceQuery.isLoading && !invoice) {
    return <InvoicePaymentSkeleton />;
  }

  if (!invoice || !breakdown) {
    const apiErr = invoiceQuery.error as Partial<ApiError> | undefined;
    const isNotFoundOrForbidden = apiErr?.statusCode === 404 || apiErr?.statusCode === 403;

    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div
          aria-hidden="true"
          className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center"
        >
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          {isNotFoundOrForbidden
            ? 'Không tìm thấy hóa đơn'
            : 'Không thể tải thông tin thanh toán'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {isNotFoundOrForbidden
            ? 'Mã hóa đơn không tồn tại hoặc bạn không có quyền truy cập.'
            : 'Đã xảy ra sự cố kết nối. Vui lòng thử lại.'}
        </p>
        <Button type="button" variant="primary" size="sm" onClick={() => navigate(ROUTES.INVOICES)}>
          Quay lại danh sách hóa đơn
        </Button>
      </div>
    );
  }

  const detailPath = ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoice.id));
  const hasPendingProof = invoice.paymentProofs.some((p) => p.status === 'PENDING');

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-text-muted flex items-center gap-2">
          <Link to={ROUTES.INVOICES} className="hover:text-brand-600 font-medium">
            Hóa đơn
          </Link>
          <span>/</span>
          <Link to={detailPath} className="hover:text-brand-600 font-medium">
            Kỳ {formatBillingMonthVi(invoice.billingMonth)}
          </Link>
          <span>/</span>
          <span className="text-text-primary font-semibold">Nộp biên nhận</span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => navigate(detailPath)}>
          Quay lại chi tiết
        </Button>
      </div>

      {invoiceQuery.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>Chưa thể làm mới thông tin hóa đơn mới nhất. Đang hiển thị dữ liệu cũ.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void invoiceQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {successNotice && (
        <div
          role="status"
          className="rounded-md border border-success-border bg-success-soft p-3.5 text-xs sm:text-sm font-medium text-success-text"
        >
          {successNotice}
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-soft p-3.5 text-xs sm:text-sm font-medium text-danger"
        >
          {formError}
        </div>
      )}

      {chatError && (
        <div
          role="alert"
          className="rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-warning-text"
        >
          {chatError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
          <section className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-3">
            <h1 className="text-lg font-bold font-heading text-text-primary">
              Hướng dẫn thanh toán trung gian
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              Chuyển khoản hoặc thanh toán trực tiếp cho chủ trọ bên ngoài nền tảng, sau đó tải ảnh
              biên nhận lên để chủ trọ đối soát. RentMate không giữ tiền và không tích hợp cổng
              thanh toán tự động.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={openingChat}
                disabled={openingChat}
                onClick={() => {
                  void handleMessageLandlord();
                }}
              >
                <MessageSquare className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Nhắn tin cho chủ trọ
              </Button>
              <Link
                to={ROUTES.MESSAGES}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Mở hộp thư Tin nhắn
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-4">
            <h2 className="text-base font-bold font-heading text-text-primary">
              Nộp ảnh biên nhận thanh toán
            </h2>

            {contractQuery.isError ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-danger-border bg-danger-soft p-3 text-xs text-danger"
              >
                <span>Không thể tải thông tin hợp đồng để xác minh quyền nộp biên nhận.</span>
                <Button type="button" variant="outline" size="sm" onClick={() => void contractQuery.refetch()}>
                  Thử lại
                </Button>
              </div>
            ) : !canSubmit && !contractQuery.isLoading ? (
              <div className="rounded-md border border-warning-border bg-warning-soft p-3 text-xs text-warning-text">
                {viewerRole !== 'PRIMARY_TENANT'
                  ? 'Chỉ người thuê đại diện đứng tên hợp đồng mới có thể nộp biên nhận thanh toán.'
                  : hasPendingProof
                    ? 'Hóa đơn đang có một biên nhận chờ chủ trọ đối soát. Vui lòng đợi kết quả trước khi nộp mới.'
                    : `Hóa đơn ở trạng thái "${getInvoiceStatusLabelVi(invoice.status)}" hoặc đã thanh toán đủ.`}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="invoice-proof-amount"
                  className="block text-xs font-semibold text-text-primary"
                >
                  Số tiền đã chuyển (VNĐ)
                </label>
                <input
                  id="invoice-proof-amount"
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  disabled={!canSubmit || submitMutation.isPending}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Ví dụ: 3500000"
                  className="w-full rounded-md border border-border-subtle bg-surface-card px-3 py-2 text-sm text-text-primary disabled:bg-surface-muted disabled:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <p className="text-[11px] text-text-muted">
                  Tối đa bằng số dư còn lại ({formatVnd(breakdown.remainingAmount)}). Bạn có thể
                  nhập số tiền nhỏ hơn để thanh toán một phần.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="invoice-proof-file"
                  className="block text-xs font-semibold text-text-primary"
                >
                  Ảnh chụp biên nhận (JPEG, PNG hoặc WebP · tối đa 5 MiB)
                </label>
                <input
                  ref={fileInputRef}
                  id="invoice-proof-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={!canSubmit || submitMutation.isPending}
                  onChange={handleFileChange}
                  className="block w-full text-xs text-text-secondary file:mr-3 file:rounded-md file:border file:border-border-subtle file:bg-surface-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-text-primary hover:file:bg-slate-200 disabled:opacity-50"
                />
                {previewUrl && (
                  <div className="mt-2 space-y-2">
                    <img
                      src={previewUrl}
                      alt="Xem trước biên nhận thanh toán"
                      className="max-h-56 rounded-lg border border-border-subtle object-contain bg-surface-muted"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={submitMutation.isPending}
                      onClick={clearSelectedFile}
                    >
                      Xóa ảnh đã chọn
                    </Button>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={submitMutation.isPending}
                disabled={!canSubmit || submitMutation.isPending}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Gửi biên nhận cho chủ trọ đối soát
              </Button>
            </form>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-heading text-text-primary">
                Lịch sử biên nhận của hóa đơn này ({invoice.paymentProofs.length})
              </h2>
              <Link
                to={ROUTES.PAYMENT_HISTORY}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Xem toàn bộ
              </Link>
            </div>
            {invoice.paymentProofs.length === 0 ? (
              <p className="text-xs text-text-muted">Chưa có biên nhận nào.</p>
            ) : (
              <ul className="space-y-2.5">
                {invoice.paymentProofs.map((proof) => (
                  <li
                    key={proof.id}
                    className="rounded-lg border border-border-subtle p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-pill text-[11px] font-semibold border ${PROOF_BADGE_CLASSES[proof.status]}`}
                        >
                          {getPaymentProofStatusLabelVi(proof.status)}
                        </span>
                        <span className="font-bold text-text-primary">
                          {formatVnd(proof.amountReported)}
                        </span>
                        {proof.confirmedAmount !== null && (
                          <span className="text-success-text font-semibold">
                            · Duyệt {formatVnd(proof.confirmedAmount)}
                          </span>
                        )}
                      </div>
                      <p className="text-text-muted">{formatVnDateTime(proof.submittedAt)}</p>
                      {proof.rejectionReason && (
                        <p className="text-danger">Lý do: {proof.rejectionReason}</p>
                      )}
                    </div>
                    {Boolean(proof.proofUrl) && isValidHttpUrl(proof.proofUrl) && (
                      <a
                        href={proof.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 font-semibold hover:underline"
                      >
                        Mở ảnh
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-4">
            <h2 className="text-base font-bold font-heading text-text-primary">
              Tóm tắt số tiền phải trả
            </h2>
            <p className="text-xs text-text-muted">
              Phòng {contractQuery.data?.room.roomCode ?? '—'} · Kỳ{' '}
              {formatBillingMonthVi(invoice.billingMonth)} · Hạn {formatVnDate(invoice.dueAt)}
            </p>
            <dl className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between">
                <dt className="text-text-muted">Tổng phát sinh kỳ này</dt>
                <dd className="font-medium text-text-primary">{formatVnd(breakdown.baseAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Nợ cũ chuyển sang</dt>
                <dd className="font-medium text-text-primary">{formatVnd(breakdown.oldDebt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Phạt quá hạn</dt>
                <dd className={`font-semibold ${breakdown.lateFee > 0 ? 'text-danger' : 'text-text-primary'}`}>
                  {formatVnd(breakdown.lateFee)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Đã thanh toán</dt>
                <dd className="font-medium text-success-text">-{formatVnd(breakdown.paidAmount)}</dd>
              </div>
              <div className="border-t border-border-subtle pt-3 flex justify-between items-baseline">
                <dt className="font-bold text-text-primary">Còn phải thanh toán</dt>
                <dd className="text-xl font-bold text-brand-700">
                  {formatVnd(breakdown.remainingAmount)}
                </dd>
              </div>
            </dl>
            <p className="rounded-md bg-surface-muted p-3 text-[11px] text-text-secondary leading-relaxed">
              Nếu hóa đơn quá hạn, mức phạt <strong>50.000đ/ngày</strong> sẽ được chốt tại thời điểm
              bạn gửi biên nhận để tránh phát sinh thêm ngày phạt trong lúc chờ chủ trọ duyệt.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default InvoicePaymentFeature;
