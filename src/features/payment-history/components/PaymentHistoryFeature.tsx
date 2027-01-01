import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import type { PaymentProofStatus } from '@/features/invoice-payments-debts/types';
import {
  formatBillingMonthVi,
  formatVnDateTime,
  formatVnd,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
  getPaymentProofStatusLabelVi,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { ROUTES } from '@/routes/paths';
import { isValidHttpUrl } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { usePaymentHistory } from '../hooks';
import { PaymentHistoryBreadcrumbHeader } from './PaymentHistoryBreadcrumbHeader';
import { PaymentHistoryEmptyState } from './PaymentHistoryEmptyState';
import { PaymentHistorySkeleton } from './PaymentHistorySkeleton';

const STATUS_TABS: ReadonlyArray<{ value: 'ALL' | PaymentProofStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ đối soát' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'REJECTED', label: 'Đã từ chối' },
];

const PROOF_BADGE_CLASSES: Readonly<Record<PaymentProofStatus, string>> = {
  PENDING: 'bg-warning-soft text-warning-text border-warning-border',
  CONFIRMED: 'bg-success-soft text-success-text border-success-border',
  REJECTED: 'bg-danger-soft text-danger border-danger-border',
};

const PAGE_SIZE = 20;

export const PaymentHistoryFeature: React.FC = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentProofStatus>('ALL');
  const [page, setPage] = useState(1);

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    }),
    [page, statusFilter],
  );

  const { data, isLoading, isFetching, isError, refetch } = usePaymentHistory(queryParams);

  const hasActiveFilters = statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setPage(1);
  };

  if (isLoading && !data) {
    return <PaymentHistorySkeleton />;
  }

  if (!data) {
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
          Không thể tải lịch sử thanh toán
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Đã xảy ra sự cố kết nối khi tải danh sách chứng từ đối soát. Vui lòng thử lại.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
          <Button type="button" variant="outline" size="sm" onClick={() => navigate(ROUTES.INVOICES)}>
            Quay lại hóa đơn
          </Button>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, data.totalPages || 1);

  return (
    <div className="w-full flex flex-col gap-6">
      <PaymentHistoryBreadcrumbHeader />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới lịch sử thanh toán mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-surface-card text-text-secondary border-border-subtle hover:border-brand-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-text-muted">
          Tổng cộng: <strong className="text-text-primary">{data.totalItems}</strong> biên nhận
        </p>
      </div>

      {data.items.length === 0 ? (
        <PaymentHistoryEmptyState
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Lịch sử chứng từ thanh toán"
          aria-busy={isFetching}
          className={`rounded-xl border border-border-subtle bg-surface-card shadow-soft-xs overflow-hidden transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-muted/60 text-left text-text-muted">
                  <th className="py-3 px-4 font-semibold">Phòng / Kỳ</th>
                  <th className="py-3 px-3 font-semibold">Trạng thái duyệt</th>
                  <th className="py-3 px-3 text-right font-semibold">Báo chuyển</th>
                  <th className="py-3 px-3 text-right font-semibold">Thực nhận</th>
                  <th className="py-3 px-3 font-semibold">Ngày gửi</th>
                  <th className="py-3 px-4 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-muted/30">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-text-primary">
                        Phòng {item.roomCode ?? '—'} · Kỳ {formatBillingMonthVi(item.billingMonth)}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {getInvoiceTypeLabelVi(item.invoiceType)} ·{' '}
                        {getInvoiceStatusLabelVi(item.invoiceStatus)}
                      </p>
                      {item.rejectionReason && (
                        <p className="text-[11px] text-danger mt-0.5">
                          Lý do từ chối: {item.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-pill text-[11px] font-semibold border ${PROOF_BADGE_CLASSES[item.status]}`}
                      >
                        {getPaymentProofStatusLabelVi(item.status)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-text-primary">
                      {formatVnd(item.amountReported)}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-success-text">
                      {item.confirmedAmount !== null ? formatVnd(item.confirmedAmount) : '—'}
                    </td>
                    <td className="py-3 px-3 text-text-muted whitespace-nowrap">
                      {formatVnDateTime(item.submittedAt)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                      {Boolean(item.proofUrl) && isValidHttpUrl(item.proofUrl) && (
                        <a
                          href={item.proofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-brand-600 hover:underline"
                        >
                          Ảnh biên nhận
                        </a>
                      )}
                      <Link
                        to={ROUTES.INVOICE_DETAIL_BY_ID.replace(
                          ':id',
                          encodeURIComponent(item.invoiceId),
                        )}
                        className="text-xs font-semibold text-text-secondary hover:text-brand-600 hover:underline"
                      >
                        Xem hóa đơn
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(data.totalItems > PAGE_SIZE || page > 1) && (
        <div className="flex items-center justify-end gap-3 text-xs">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Trang trước
          </Button>
          <span className="text-text-muted">
            Trang {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
};

export default PaymentHistoryFeature;
