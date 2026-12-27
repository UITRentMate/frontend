import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { BellRing, FileSearch } from 'lucide-react';

import { invoicePaymentsDebtsApi } from '@/features/invoice-payments-debts/api/invoicePaymentsDebtsApi';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { LiveInvoiceDetailModal } from '@/features/landlord-utilities-invoices/components/LiveInvoiceDetailModal';
import {
  formatBillingMonthVi,
  formatVnDate,
  formatVnd,
  getDebtBadgeState,
  getInvoiceTypeLabelVi,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import type { DebtLedgerFeedback, DebtLedgerFilterValue } from '../types';

const STATUS_TABS: ReadonlyArray<{ value: DebtLedgerFilterValue; label: string }> = [
  { value: 'ALL', label: 'Tất cả nợ mở' },
  { value: 'OVERDUE', label: 'Quá hạn' },
  { value: 'PARTIALLY_PAID', label: 'Đã trả một phần' },
  { value: 'ISSUED', label: 'Chờ thanh toán' },
];

const BADGE_CONFIG = {
  BAD_DEBT: {
    label: 'Nợ xấu ≥ 5 ngày',
    cls: 'bg-danger-soft text-danger border-danger-border',
  },
  OVERDUE: {
    label: 'Quá hạn',
    cls: 'bg-warning-soft text-warning-text border-warning-border',
  },
  PARTIALLY_PAID: {
    label: 'Trả một phần',
    cls: 'bg-indigo-50 text-brand-700 border-indigo-200',
  },
  ISSUED: {
    label: 'Chờ thanh toán',
    cls: 'bg-slate-100 text-text-secondary border-border-subtle',
  },
} as const;

const PAGE_SIZE = 20;

export const LandlordDebtWorkspace: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const [statusFilter, setStatusFilter] = useState<DebtLedgerFilterValue>('ALL');
  const [page, setPage] = useState(1);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [remindingInvoiceId, setRemindingInvoiceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<DebtLedgerFeedback | null>(null);

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    }),
    [page, statusFilter],
  );

  const debtsQuery = useQuery({
    queryKey: invoicePaymentsDebtsKeys.debtsList(userId, queryParams),
    queryFn: ({ signal }) => invoicePaymentsDebtsApi.listDebts(queryParams, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });

  const remindMutation = useMutation({
    mutationFn: (invoiceId: string) => invoicePaymentsDebtsApi.remindDebt(invoiceId),
    onMutate: (invoiceId: string) => {
      setRemindingInvoiceId(invoiceId);
      setFeedback(null);
    },
    onSuccess: () => {
      setFeedback({
        kind: 'ok',
        text: 'Đã gửi thông báo nhắc thanh toán tới người thuê đại diện.',
      });
    },
    onError: (err: Error) => {
      setFeedback({
        kind: 'err',
        text: err.message || 'Không thể gửi nhắc thanh toán.',
      });
    },
    onSettled: () => {
      setRemindingInvoiceId(null);
    },
  });

  const data = debtsQuery.data;
  const totalPages = Math.max(1, data?.totalPages || 1);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Sổ nợ &amp; Nhắc thanh toán
        </h1>
        <p className="text-xs text-text-muted">
          Theo dõi toàn bộ hóa đơn chưa tất toán, tiền phạt quá hạn 50.000đ/ngày, gửi nhắc nợ và đối soát biên nhận trực tiếp qua API.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm">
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
                className={`rounded-pill border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-text-muted">
          Khoản nợ mở: <strong className="text-text-primary">{data?.totalItems ?? 0}</strong>
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.kind === 'ok'
              ? 'border-success-border bg-success-soft text-success-text'
              : 'border-danger-border bg-danger-soft text-danger'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Đóng thông báo"
            className="font-bold cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {debtsQuery.isError && data && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft p-3 text-xs font-medium text-text-primary"
        >
          <span>Chưa thể làm mới sổ công nợ mới nhất. Đang hiển thị dữ liệu cũ.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void debtsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
        {debtsQuery.isLoading && !data ? (
          <p className="p-8 text-center text-sm text-text-muted">Đang tải sổ công nợ...</p>
        ) : debtsQuery.isError && !data ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm text-danger">
              {(debtsQuery.error as Error)?.message ?? 'Không thể tải danh sách công nợ.'}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => void debtsQuery.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">
            Hiện không có khoản công nợ nào khớp bộ lọc.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-slate-50 text-left text-text-muted">
                  <th className="py-3 px-4 font-semibold">Phòng / Khách thuê</th>
                  <th className="py-3 px-3 font-semibold">Kỳ / Loại</th>
                  <th className="py-3 px-3 font-semibold">Trạng thái</th>
                  <th className="py-3 px-3 text-right font-semibold">Quá hạn</th>
                  <th className="py-3 px-3 text-right font-semibold">Phạt</th>
                  <th className="py-3 px-3 text-right font-semibold">Còn nợ</th>
                  <th className="py-3 px-3 font-semibold">Hạn đóng</th>
                  <th className="py-3 px-4 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((debt) => {
                  const badgeState = getDebtBadgeState(debt);
                  const badge = BADGE_CONFIG[badgeState];
                  const isReminding = remindingInvoiceId === debt.id;

                  return (
                    <tr key={debt.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-text-primary">
                          Phòng {debt.roomCode ?? '—'}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {debt.tenantName ?? '—'}
                          {debt.tenantPhone ? ` · ${debt.tenantPhone}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-text-secondary">
                        <p>{formatBillingMonthVi(debt.billingMonth)}</p>
                        <p className="text-[11px] text-text-muted">
                          {getInvoiceTypeLabelVi(debt.invoiceType)}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-text-primary">
                        {debt.overdueDays > 0 ? `${debt.overdueDays} ngày` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right text-danger">
                        {debt.lateFee > 0 ? formatVnd(debt.lateFee) : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-text-primary">
                        {formatVnd(debt.remainingAmount)}
                      </td>
                      <td className="py-3 px-3 text-text-muted whitespace-nowrap">
                        {formatVnDate(debt.dueAt)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          isLoading={isReminding}
                          disabled={Boolean(remindingInvoiceId)}
                          onClick={() => remindMutation.mutate(debt.id)}
                        >
                          <BellRing className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                          Nhắc nợ
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => setSelectedInvoiceId(debt.id)}
                        >
                          <FileSearch className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                          Đối soát
                        </Button>
                        {debt.isBadDebtEligible && (
                          <Link
                            to={ROUTES.LANDLORD_CONTRACTS}
                            className="inline-block text-[11px] font-semibold text-danger hover:underline ml-1"
                          >
                            Thanh lý
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {data && (data.totalItems > PAGE_SIZE || page > 1) && (
        <div className="flex items-center justify-end gap-3 text-xs">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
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
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Trang sau
          </Button>
        </div>
      )}

      <LiveInvoiceDetailModal
        invoiceId={selectedInvoiceId}
        onClose={() => setSelectedInvoiceId(null)}
      />
    </div>
  );
};
