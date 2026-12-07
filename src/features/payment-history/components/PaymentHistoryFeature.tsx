import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { PAYMENT_HISTORY_STATUS_FILTER_OPTIONS } from '../constants';
import { usePaymentHistory } from '../hooks';
import {
  PAYMENT_HISTORY_PAGE_SIZE,
  calculatePaymentHistorySummary,
  extractAvailablePaymentPeriods,
  filterAndPaginatePaymentHistory,
  formatPeriodShortLabel,
  normalizePaymentHistorySearch,
} from '../utils/validation';
import { PaymentHistoryBreadcrumbHeader } from './PaymentHistoryBreadcrumbHeader';
import { PaymentHistoryEmptyState } from './PaymentHistoryEmptyState';
import { PaymentHistoryFilterBar } from './PaymentHistoryFilterBar';
import { PaymentHistorySkeleton } from './PaymentHistorySkeleton';
import { PaymentHistorySummaryCards } from './PaymentHistorySummaryCards';
import { PaymentHistoryTable } from './PaymentHistoryTable';
import type {
  PaymentHistoryFilterOption,
  PaymentHistoryFilterStatus,
} from '../types';

export const PaymentHistoryFeature: React.FC = () => {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<PaymentHistoryFilterStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: records,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = usePaymentHistory();

  useEffect(() => {
    const nextSearch = normalizePaymentHistorySearch(searchInput);
    if (nextSearch === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(nextSearch);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const summary = useMemo(
    () => calculatePaymentHistorySummary(records || []),
    [records]
  );

  const periodOptions = useMemo<readonly PaymentHistoryFilterOption[]>(() => {
    const base: PaymentHistoryFilterOption[] = [{ value: 'ALL', label: 'Tất cả các kỳ' }];
    for (const month of extractAvailablePaymentPeriods(records || [])) {
      base.push({ value: month, label: formatPeriodShortLabel(month) });
    }
    return base;
  }, [records]);

  const filteredResult = useMemo(
    () =>
      filterAndPaginatePaymentHistory(records || [], {
        search: debouncedSearch,
        billingMonth: periodFilter,
        status: statusFilter,
        page: currentPage,
        limit: PAYMENT_HISTORY_PAGE_SIZE,
      }),
    [records, debouncedSearch, periodFilter, statusFilter, currentPage]
  );

  const hasActiveFilters =
    Boolean(searchInput.trim()) || periodFilter !== 'ALL' || statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setPeriodFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  if (isLoading && !records) {
    return <PaymentHistorySkeleton />;
  }

  if (!records) {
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
          Đã xảy ra sự cố kết nối khi tải danh sách giao dịch đối soát hóa đơn của bạn. Vui lòng thử
          lại.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              void refetch();
            }}
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(ROUTES.INVOICES)}
            className="w-full sm:w-auto"
          >
            Quay lại danh sách hóa đơn
          </Button>
        </div>
      </div>
    );
  }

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
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      <PaymentHistorySummaryCards summary={summary} />

      <div className="flex flex-col gap-4">
        <PaymentHistoryFilterBar
          searchQuery={searchInput}
          periodFilter={periodFilter}
          statusFilter={statusFilter}
          periodOptions={periodOptions}
          statusOptions={PAYMENT_HISTORY_STATUS_FILTER_OPTIONS}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={setSearchInput}
          onPeriodChange={(nextPeriod) => {
            setPeriodFilter(nextPeriod);
            setCurrentPage(1);
          }}
          onStatusChange={(nextStatus) => {
            setStatusFilter(nextStatus);
            setCurrentPage(1);
          }}
          onResetFilters={handleResetFilters}
        />

        {filteredResult.totalFiltered === 0 ? (
          <PaymentHistoryEmptyState
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />
        ) : (
          <PaymentHistoryTable
            records={filteredResult.items}
            totalFiltered={filteredResult.totalFiltered}
            page={filteredResult.page}
            limit={filteredResult.limit}
            isRefreshing={isFetching}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
};

export default PaymentHistoryFeature;
