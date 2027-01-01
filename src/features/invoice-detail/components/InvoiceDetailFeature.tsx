import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import type { PaymentProofStatus } from '@/features/invoice-payments-debts/types';
import type { InvoiceStatus } from '@/features/meters-invoices/types';
import {
  canSubmitInvoicePaymentProof,
  computeInvoiceBreakdown,
  formatBillingMonthVi,
  formatVnDate,
  formatVnDateTime,
  formatVnd,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
  getPaymentProofStatusLabelVi,
  resolveInvoiceViewerRole,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { isValidHttpUrl } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useInvoiceDetail } from '../hooks';
import type { InvoiceDetailFeatureProps } from '../types';
import { InvoiceDetailSkeleton } from './InvoiceDetailSkeleton';

const STATUS_BADGE_CLASSES: Readonly<Record<InvoiceStatus, string>> = {
  DRAFT: 'bg-surface-muted text-text-muted border-border-subtle',
  ISSUED: 'bg-brand-50 text-brand-700 border-brand-200',
  PARTIALLY_PAID: 'bg-warning-soft text-warning-text border-warning-border',
  OVERDUE: 'bg-danger-soft text-danger border-danger-border',
  PAID: 'bg-success-soft text-success-text border-success-border',
  CANCELLED: 'bg-surface-muted text-text-muted border-border-subtle',
};

const PROOF_BADGE_CLASSES: Readonly<Record<PaymentProofStatus, string>> = {
  PENDING: 'bg-warning-soft text-warning-text border-warning-border',
  CONFIRMED: 'bg-success-soft text-success-text border-success-border',
  REJECTED: 'bg-danger-soft text-danger border-danger-border',
};

export const InvoiceDetailFeature: React.FC<InvoiceDetailFeatureProps> = ({ invoiceId }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: invoice,
    contract,
    contractLoading,
    contractError,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useInvoiceDetail(invoiceId);

  const viewerRole = useMemo(
    () => resolveInvoiceViewerRole(user, contract),
    [user, contract],
  );

  const breakdown = useMemo(
    () => (invoice ? computeInvoiceBreakdown(invoice) : null),
    [invoice],
  );

  const canPay = useMemo(
    () => (invoice ? canSubmitInvoicePaymentProof(invoice, viewerRole) : false),
    [invoice, viewerRole],
  );

  if (isLoading && !invoice) {
    return <InvoiceDetailSkeleton />;
  }

  if (!invoice || !breakdown) {
    const apiErr = error as Partial<ApiError> | undefined;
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
            ? 'Không tìm thấy thông tin hóa đơn'
            : 'Không thể tải chi tiết hóa đơn'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {isNotFoundOrForbidden
            ? 'Mã hóa đơn không tồn tại hoặc bạn không thuộc hợp đồng được phân quyền xem hóa đơn này.'
            : 'Đã xảy ra sự cố kết nối khi tải bảng kê chi tiết hóa đơn. Vui lòng thử lại.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {!isNotFoundOrForbidden && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                void refetch();
              }}
            >
              Thử tải lại
            </Button>
          )}
          <Button
            type="button"
            variant={isNotFoundOrForbidden ? 'primary' : 'outline'}
            size="sm"
            onClick={() => navigate(ROUTES.INVOICES)}
          >
            Quay lại danh sách hóa đơn
          </Button>
        </div>
      </div>
    );
  }

  const hasPendingProof = invoice.paymentProofs.some((p) => p.status === 'PENDING');
  const payPath = ROUTES.INVOICE_PAYMENT_BY_ID.replace(':id', encodeURIComponent(invoice.id));

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-text-muted flex items-center gap-2">
          <Link to={ROUTES.INVOICES} className="hover:text-brand-600 font-medium">
            Hóa đơn
          </Link>
          <span>/</span>
          <span className="text-text-primary font-semibold">
            Kỳ {formatBillingMonthVi(invoice.billingMonth)}
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => navigate(ROUTES.INVOICES)}>
          Quay lại danh sách
        </Button>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới chi tiết hóa đơn mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold font-heading text-text-primary">
              Hóa đơn {getInvoiceTypeLabelVi(invoice.invoiceType)} · Kỳ{' '}
              {formatBillingMonthVi(invoice.billingMonth)}
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Phòng {contract?.room.roomCode ?? '—'} ·{' '}
              {contract?.room.property.name ??
                (contractError
                  ? 'Không thể tải thông tin phòng'
                  : contractLoading
                    ? 'Đang tải thông tin phòng'
                    : '—')}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-pill text-xs font-semibold border ${STATUS_BADGE_CLASSES[invoice.status]}`}
          >
            {getInvoiceStatusLabelVi(invoice.status)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div>
            <p className="text-text-muted">Phát hành</p>
            <p className="font-semibold text-text-primary mt-0.5">{formatVnDate(invoice.issuedAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Hạn thanh toán</p>
            <p className="font-semibold text-text-primary mt-0.5">{formatVnDate(invoice.dueAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Thanh toán lúc</p>
            <p className="font-semibold text-text-primary mt-0.5">{formatVnDateTime(invoice.paidAt)}</p>
          </div>
          <div>
            <p className="text-text-muted">Người thuê đại diện</p>
            <p className="font-semibold text-text-primary mt-0.5">
              {contract?.tenant?.fullName ?? '—'}
            </p>
          </div>
        </div>

        {invoice.cancelledReason && (
          <div className="rounded-md border border-danger-border bg-danger-soft p-3 text-xs text-danger">
            <strong>Lý do hủy:</strong> {invoice.cancelledReason}
          </div>
        )}

        {invoice.adjustsInvoiceId && (
          <p className="text-xs text-text-secondary">
            Điều chỉnh cho hóa đơn gốc:{' '}
            <Link
              to={ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoice.adjustsInvoiceId))}
              className="text-brand-600 font-semibold hover:underline"
            >
              Xem hóa đơn gốc
            </Link>
          </p>
        )}

        {invoice.adjustmentInvoices.length > 0 && (
          <div className="text-xs text-text-secondary flex flex-wrap items-center gap-2">
            <span>Hóa đơn điều chỉnh liên quan:</span>
            {invoice.adjustmentInvoices.map((adj) => (
              <Link
                key={adj.id}
                to={ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(adj.id))}
                className="px-2.5 py-0.5 rounded-pill border border-brand-200 bg-brand-50 text-brand-700 font-semibold hover:bg-brand-100"
              >
                {formatVnd(adj.totalAmount)} ({getInvoiceStatusLabelVi(adj.status)})
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
          <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-4">
            <h2 className="text-base font-bold font-heading text-text-primary">Chi tiết khoản thu</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-left text-text-muted">
                    <th className="py-2 pr-3 font-semibold">Khoản mục</th>
                    <th className="py-2 px-2 text-right font-semibold">SL</th>
                    <th className="py-2 px-2 text-right font-semibold">Đơn giá</th>
                    <th className="py-2 pl-2 text-right font-semibold">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-text-primary">{item.description}</p>
                        {item.reason && (
                          <p className="text-[11px] text-text-muted mt-0.5">Lý do: {item.reason}</p>
                        )}
                        {item.evidenceUrl && isValidHttpUrl(item.evidenceUrl) && (
                          <a
                            href={item.evidenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-brand-600 hover:underline mt-0.5 inline-block"
                          >
                            Xem bằng chứng đính kèm
                          </a>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-right text-text-secondary">{item.quantity}</td>
                      <td className="py-2.5 px-2 text-right text-text-secondary">
                        {formatVnd(item.unitPrice)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-semibold text-text-primary">
                        {formatVnd(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {invoice.isWaterEstimated && (
              <p className="text-xs rounded-md border border-warning-border bg-warning-soft text-warning-text p-3">
                Tiền nước kỳ này được tạm tính theo mức khoán <strong>5m³</strong> do chưa có chỉ số
                đồng hồ nước thực tế.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-4">
            <h2 className="text-base font-bold font-heading text-text-primary">
              Chỉ số điện &amp; nước kỳ này
            </h2>
            {invoice.meterReadings.length === 0 ? (
              <p className="text-xs sm:text-sm text-text-muted">
                Hóa đơn này không gắn với bản ghi đồng hồ điện/nước.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {invoice.meterReadings.map((reading) => (
                  <div
                    key={reading.id}
                    className="rounded-lg border border-border-subtle bg-surface-muted/40 p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-text-primary">
                        {reading.meterType === 'ELECTRICITY' ? 'Đồng hồ điện' : 'Đồng hồ nước'}
                      </span>
                      <span className="text-text-muted">{formatVnDateTime(reading.recordedAt)}</span>
                    </div>
                    <p className="text-text-secondary">
                      {reading.previousValue} → <strong>{reading.currentValue}</strong> (tiêu thụ{' '}
                      <strong>{reading.usage}</strong>{' '}
                      {reading.meterType === 'ELECTRICITY' ? 'kWh' : 'm³'})
                    </p>
                    <p className="text-text-muted">Đơn giá: {formatVnd(reading.unitPrice)}</p>
                    {reading.photoUrl && isValidHttpUrl(reading.photoUrl) ? (
                      <a
                        href={reading.photoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-brand-600 font-semibold hover:underline"
                      >
                        Xem ảnh đồng hồ
                      </a>
                    ) : (
                      <p className="text-text-muted italic">
                        {reading.photoUrl ? 'Đường dẫn ảnh không hợp lệ' : 'Không đính kèm ảnh'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold font-heading text-text-primary">
                Biên nhận thanh toán đã nộp ({invoice.paymentProofs.length})
              </h2>
              <Link
                to={ROUTES.PAYMENT_HISTORY}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Tất cả lịch sử
              </Link>
            </div>
            {invoice.paymentProofs.length === 0 ? (
              <p className="text-xs sm:text-sm text-text-muted">Chưa có biên nhận nào được gửi.</p>
            ) : (
              <ul className="space-y-3">
                {invoice.paymentProofs.map((proof) => (
                  <li
                    key={proof.id}
                    className="rounded-lg border border-border-subtle p-3.5 text-xs flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-pill text-[11px] font-semibold border ${PROOF_BADGE_CLASSES[proof.status]}`}
                        >
                          {getPaymentProofStatusLabelVi(proof.status)}
                        </span>
                        <span className="font-bold text-text-primary">
                          Báo chuyển: {formatVnd(proof.amountReported)}
                        </span>
                        {proof.confirmedAmount !== null && (
                          <span className="text-success-text font-semibold">
                            · Xác nhận: {formatVnd(proof.confirmedAmount)}
                          </span>
                        )}
                      </div>
                      <p className="text-text-muted">Gửi lúc: {formatVnDateTime(proof.submittedAt)}</p>
                      {proof.rejectionReason && (
                        <p className="text-danger">Lý do từ chối: {proof.rejectionReason}</p>
                      )}
                    </div>
                    {Boolean(proof.proofUrl) && isValidHttpUrl(proof.proofUrl) && (
                      <a
                        href={proof.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 font-semibold hover:underline shrink-0"
                      >
                        Xem ảnh biên nhận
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
            <h2 className="text-base font-bold font-heading text-text-primary">Tổng kết thanh toán</h2>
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
                <dt className="text-text-muted">Phạt quá hạn (50.000đ/ngày)</dt>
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

            {canPay && (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => navigate(payPath)}
                className="w-full"
              >
                Nộp biên nhận thanh toán
              </Button>
            )}

            {!canPay && !contractLoading && viewerRole === 'CO_RESIDENT' && invoice.remainingAmount > 0 && (
              <p className="text-xs text-text-muted rounded-md bg-surface-muted p-3">
                Chỉ người thuê đại diện đứng tên hợp đồng mới có quyền nộp biên nhận thanh toán.
              </p>
            )}

            {hasPendingProof && (
              <p className="text-xs text-warning-text rounded-md border border-warning-border bg-warning-soft p-3">
                Đang có một biên nhận thanh toán chờ chủ trọ đối soát. Bạn chưa thể nộp thêm biên
                nhận mới cho tới khi biên nhận này được duyệt hoặc từ chối.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default InvoiceDetailFeature;
