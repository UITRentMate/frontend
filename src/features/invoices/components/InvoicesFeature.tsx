import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { INVOICES_PAGE_SIZE, INVOICE_STATUS_FILTER_OPTIONS } from '../constants';
import { useInvoices } from '../hooks';
import {
  canPayInvoice,
  formatBillingMonthLabel,
  normalizeInvoiceSearch,
} from '../utils/validation';
import { InvoiceCard } from './InvoiceCard';
import { InvoicesBreadcrumbHeader } from './InvoicesBreadcrumbHeader';
import { InvoicesBusinessNotice } from './InvoicesBusinessNotice';
import { InvoicesEmptyState } from './InvoicesEmptyState';
import { InvoicesFilterBar } from './InvoicesFilterBar';
import { InvoicesListSkeleton } from './InvoicesListSkeleton';
import { InvoicesPagination } from './InvoicesPagination';
import type {
  InvoiceFilterOption,
  InvoiceFilterStatus,
  InvoiceListItem,
} from '../types';

export const InvoicesFeature: React.FC = () => {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [contractFilter, setContractFilter] = useState('ALL');
  const [billingMonthFilter, setBillingMonthFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<InvoiceFilterStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const nextSearch = normalizeInvoiceSearch(searchInput);
    if (nextSearch === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(nextSearch);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useInvoices({
    page: currentPage,
    limit: INVOICES_PAGE_SIZE,
    contractId: contractFilter,
    billingMonth: billingMonthFilter,
    status: statusFilter,
    search: debouncedSearch,
  });

  const contractOptions = useMemo<readonly InvoiceFilterOption[]>(() => {
    const base: InvoiceFilterOption[] = [{ value: 'ALL', label: 'Tất cả phòng thuê' }];
    if (!data?.availableContracts?.length) {
      const seen = new Set<string>();
      for (const item of data?.items || []) {
        if (!seen.has(item.contractId)) {
          seen.add(item.contractId);
          base.push({
            value: item.contractId,
            label: `${item.roomShortLabel || item.roomTitle} (${item.contractCode})`,
          });
        }
      }
    } else {
      for (const c of data.availableContracts) {
        base.push({ value: c.contractId, label: c.roomLabel });
      }
    }
    if (contractFilter !== 'ALL' && !base.some((opt) => opt.value === contractFilter)) {
      base.push({ value: contractFilter, label: contractFilter });
    }
    return base;
  }, [data?.availableContracts, data?.items, contractFilter]);

  const billingMonthOptions = useMemo<readonly InvoiceFilterOption[]>(() => {
    const base: InvoiceFilterOption[] = [{ value: 'ALL', label: 'Tất cả các kỳ' }];
    const months =
      data?.availableBillingMonths && data.availableBillingMonths.length > 0
        ? data.availableBillingMonths
        : Array.from(new Set((data?.items || []).map((item) => item.billingMonth))).sort((a, b) =>
            b.localeCompare(a)
          );
    for (const month of months) {
      base.push({ value: month, label: formatBillingMonthLabel(month) });
    }
    if (billingMonthFilter !== 'ALL' && !base.some((opt) => opt.value === billingMonthFilter)) {
      base.push({
        value: billingMonthFilter,
        label: formatBillingMonthLabel(billingMonthFilter),
      });
    }
    return base;
  }, [data?.availableBillingMonths, data?.items, billingMonthFilter]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    contractFilter !== 'ALL' ||
    billingMonthFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setContractFilter('ALL');
    setBillingMonthFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!data) return;
    const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    scrollToTop();
  };

  const handleOpenPaymentHistory = () => {
    setErrorMessage(null);
    /* shortcut: status banner until FE-16-P2 (/invoices/payment-history) route is merged */
    setActionNotice(
      'Trang Lịch sử thanh toán đang được đồng bộ ở bản cập nhật kế tiếp. Bạn có thể lọc trạng thái "Đã thanh toán đủ" ngay tại đây để tra cứu các kỳ đã hoàn tất.'
    );
    scrollToTop();
  };

  const handleViewDetail = (invoice: InvoiceListItem) => {
    setErrorMessage(null);
    /* shortcut: status banner until FE-14-P2 (/invoices/:id) route is merged */
    setActionNotice(
      `Chi tiết bảng kê điện nước & chứng từ của hóa đơn ${invoice.invoiceCode} (${formatBillingMonthLabel(invoice.billingMonth)}) sẽ được kết nối trực tiếp ở bản cập nhật kế tiếp.`
    );
    scrollToTop();
  };

  const handlePayInvoice = (invoice: InvoiceListItem) => {
    if (!canPayInvoice(invoice)) {
      setActionNotice(null);
      setErrorMessage(
        'Chỉ Chủ hợp đồng mới có quyền nộp chứng từ thanh toán cho các hóa đơn còn dư nợ.'
      );
      scrollToTop();
      return;
    }

    setErrorMessage(null);
    /* shortcut: status banner until FE-15-P2 (/invoices/:id/pay) route is merged */
    setActionNotice(
      `Cổng nộp chứng từ chuyển khoản cho hóa đơn ${invoice.invoiceCode} (số tiền cần thanh toán: ${formatCurrency(invoice.remainingAmount)}) sẽ mở ở bản cập nhật kế tiếp.`
    );
    scrollToTop();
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
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(ROUTES.CONTRACTS)}
            className="w-full sm:w-auto"
          >
            Xem hợp đồng của tôi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6">
      <InvoicesBreadcrumbHeader onOpenPaymentHistory={handleOpenPaymentHistory} />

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

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-danger-soft border border-danger-border rounded-md text-xs sm:text-sm text-danger font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Đóng thông báo lỗi"
            className="text-danger hover:opacity-80 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 bg-brand-50 border border-brand-200 rounded-md text-xs sm:text-sm text-brand-700 font-medium flex items-center justify-between gap-3"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Đóng thông báo"
            className="text-brand-700 hover:text-brand-900 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      <InvoicesFilterBar
        searchQuery={searchInput}
        contractFilter={contractFilter}
        billingMonthFilter={billingMonthFilter}
        statusFilter={statusFilter}
        contractOptions={contractOptions}
        billingMonthOptions={billingMonthOptions}
        statusOptions={INVOICE_STATUS_FILTER_OPTIONS}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchInput}
        onContractChange={(nextContractId) => {
          setContractFilter(nextContractId);
          setCurrentPage(1);
        }}
        onBillingMonthChange={(nextMonth) => {
          setBillingMonthFilter(nextMonth);
          setCurrentPage(1);
        }}
        onStatusChange={(nextStatus) => {
          setStatusFilter(nextStatus);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
      />

      {data.items.length === 0 ? (
        <InvoicesEmptyState
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Danh sách hóa đơn của tôi"
          aria-busy={isFetching}
          className={`flex flex-col gap-4 py-0.5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {data.items.map((invoice) => (
            <InvoiceCard
              key={invoice.id}
              invoice={invoice}
              onViewDetail={handleViewDetail}
              onPayInvoice={handlePayInvoice}
            />
          ))}
        </section>
      )}

      {data.total > 0 && (
        <InvoicesPagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          onPageChange={handlePageChange}
        />
      )}

      <InvoicesBusinessNotice />
    </div>
  );
};

export default InvoicesFeature;
