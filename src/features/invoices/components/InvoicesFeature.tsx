import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type {
  InvoiceStatus,
  InvoiceSummaryDTO,
} from '@/features/meters-invoices/types';
import {
  formatBillingMonthVi,
  formatVnDate,
  formatVnd,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
  resolveInvoiceViewerRole,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { useQuery } from '@tanstack/react-query';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useInvoices } from '../hooks';
import { InvoicesBreadcrumbHeader } from './InvoicesBreadcrumbHeader';
import { InvoicesBusinessNotice } from './InvoicesBusinessNotice';
import { InvoicesEmptyState } from './InvoicesEmptyState';
import { InvoicesListSkeleton } from './InvoicesListSkeleton';
import { InvoicesPagination } from './InvoicesPagination';

const TENANT_STATUS_TABS: ReadonlyArray<{ value: 'ALL' | InvoiceStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'ISSUED', label: 'Chờ thanh toán' },
  { value: 'PARTIALLY_PAID', label: 'Đã trả một phần' },
  { value: 'OVERDUE', label: 'Quá hạn' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const STATUS_BADGE_CLASSES: Readonly<Record<InvoiceStatus, string>> = {
  DRAFT: 'bg-surface-muted text-text-muted border-border-subtle',
  ISSUED: 'bg-brand-50 text-brand-700 border-brand-200',
  PARTIALLY_PAID: 'bg-warning-soft text-warning-text border-warning-border',
  OVERDUE: 'bg-danger-soft text-danger border-danger-border',
  PAID: 'bg-success-soft text-success-text border-success-border',
  CANCELLED: 'bg-surface-muted text-text-muted border-border-subtle',
};

const PAYABLE_STATUSES: ReadonlySet<InvoiceStatus> = new Set([
  'ISSUED',
  'PARTIALLY_PAID',
  'OVERDUE',
]);

export const InvoicesFeature: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [billingMonthInput, setBillingMonthInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const queryParams = useMemo(
    () => ({
      page: currentPage,
      limit: 20,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
      ...(billingMonthInput ? { billingMonth: billingMonthInput } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [currentPage, statusFilter, billingMonthInput, debouncedSearch],
  );

  const { data, isLoading, isFetching, isError, refetch } = useInvoices(queryParams);

  const contractsQuery = useQuery({
    queryKey: contractsDepositsKeys.allForInvoices(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  });

  const viewerRoleByContract = useMemo(() => {
    const map = new Map<string, ReturnType<typeof resolveInvoiceViewerRole>>();
    for (const c of contractsQuery.data ?? []) {
      map.set(c.id, resolveInvoiceViewerRole(user, c));
    }
    return map;
  }, [contractsQuery.data, user]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) || Boolean(billingMonthInput) || statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setBillingMonthInput('');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handleOpenDetail = (invoice: InvoiceSummaryDTO) => {
    navigate(ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoice.id)));
  };

  const handleOpenPayment = (invoice: InvoiceSummaryDTO) => {
    navigate(ROUTES.INVOICE_PAYMENT_BY_ID.replace(':id', encodeURIComponent(invoice.id)));
  };

  if (isLoading && !data) {
    return <InvoicesListSkeleton />;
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
          Không thể tải danh sách hóa đơn
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Đã xảy ra sự cố kết nối khi tải thông tin hóa đơn thuê phòng của bạn. Vui lòng thử lại.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(ROUTES.CONTRACTS)}
          >
            Xem hợp đồng của tôi
          </Button>
        </div>
      </div>
    );
  }

  const visibleItems = data.items.filter((item) => item.status !== 'DRAFT');
  const hiddenDraftCount = data.items.length - visibleItems.length;

  return (
    <div className="w-full flex flex-col gap-6">
      <InvoicesBreadcrumbHeader
        onOpenPaymentHistory={() => navigate(ROUTES.PAYMENT_HISTORY)}
      />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới danh sách hóa đơn mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      {contractsQuery.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Không thể xác minh vai trò hợp đồng để hiển thị nút nộp biên nhận. Vui lòng thử tải lại.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void contractsQuery.refetch()}
          >
            Thử lại
          </Button>
        </div>
      )}

      <section
        aria-label="Bộ lọc hóa đơn"
        className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {TENANT_STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setCurrentPage(1);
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo mã phòng, tên người thuê hoặc khu trọ..."
            aria-label="Tìm kiếm hóa đơn"
            maxLength={100}
            className="sm:col-span-2 rounded-md border border-border-subtle bg-surface-card px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={billingMonthInput}
              onChange={(e) => {
                setBillingMonthInput(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Lọc theo kỳ hóa đơn"
              className="flex-1 rounded-md border border-border-subtle bg-surface-card px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Xóa lọc
              </Button>
            )}
          </div>
        </div>
      </section>

      {hiddenDraftCount > 0 && (
        <p className="text-xs text-text-muted">
          Đang ẩn <strong>{hiddenDraftCount}</strong> hóa đơn bản nháp (chưa được chủ trọ phát hành) khỏi trang này.
        </p>
      )}

      {visibleItems.length === 0 ? (
        <InvoicesEmptyState
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Danh sách hóa đơn của tôi"
          aria-busy={isFetching}
          className={`flex flex-col gap-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}
        >
          {visibleItems.map((invoice) => {
            const role = viewerRoleByContract.get(invoice.contractId) ?? 'NONE';
            const canPay =
              role === 'PRIMARY_TENANT' &&
              PAYABLE_STATUSES.has(invoice.status) &&
              invoice.remainingAmount > 0;
            const badgeClass =
              STATUS_BADGE_CLASSES[invoice.status] ?? STATUS_BADGE_CLASSES.CANCELLED;

            return (
              <article
                key={invoice.id}
                className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm sm:text-base font-bold font-heading text-text-primary">
                      Phòng {invoice.room?.roomCode ?? '—'} · Kỳ {formatBillingMonthVi(invoice.billingMonth)}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-pill text-[11px] font-semibold border ${badgeClass}`}>
                      {getInvoiceStatusLabelVi(invoice.status)}
                    </span>
                    <span className="px-2 py-0.5 rounded-pill text-[11px] font-medium bg-surface-muted text-text-secondary border border-border-subtle">
                      {getInvoiceTypeLabelVi(invoice.invoiceType)}
                    </span>
                    {invoice.isWaterEstimated && (
                      <span className="px-2 py-0.5 rounded-pill text-[11px] font-medium bg-warning-soft text-warning-text border border-warning-border">
                        Nước tạm tính 5m³
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                    <span>Hạn đóng: {formatVnDate(invoice.dueAt)}</span>
                    <span>Tổng gốc: {formatVnd(invoice.totalAmount)}</span>
                    {invoice.lateFee > 0 && (
                      <span className="text-danger font-medium">
                        Phạt quá hạn: {formatVnd(invoice.lateFee)}
                      </span>
                    )}
                    <span>Đã trả: {formatVnd(invoice.paidAmount)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-end shrink-0">
                  <div className="text-left md:text-right">
                    <p className="text-[11px] text-text-muted">Còn phải thanh toán</p>
                    <p className="text-base sm:text-lg font-bold text-text-primary">
                      {formatVnd(invoice.remainingAmount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDetail(invoice)}
                    >
                      Xem chi tiết
                    </Button>
                    {canPay && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenPayment(invoice)}
                      >
                        Nộp biên nhận
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {data.pagination.totalItems > 0 && (
        <InvoicesPagination
          page={data.pagination.page}
          limit={data.pagination.limit}
          total={data.pagination.totalItems}
          onPageChange={(nextPage) => {
            setCurrentPage(nextPage);
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      <InvoicesBusinessNotice />
    </div>
  );
};

export default InvoicesFeature;
