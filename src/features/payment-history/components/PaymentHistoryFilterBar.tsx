import React from 'react';

import dropdownChevronSvg from '@/assets/invoices/dropdown-chevron.svg';
import filterResetSvg from '@/assets/payment-history/filter-reset.svg';
import searchSvg from '@/assets/payment-history/search.svg';

import type {
  PaymentHistoryFilterBarProps,
  PaymentHistoryFilterStatus,
} from '../types';

export const PaymentHistoryFilterBar: React.FC<PaymentHistoryFilterBarProps> = ({
  searchQuery,
  periodFilter,
  statusFilter,
  periodOptions,
  statusOptions,
  hasActiveFilters,
  onSearchChange,
  onPeriodChange,
  onStatusChange,
  onResetFilters,
}) => {
  return (
    <section
      aria-label="Tìm kiếm và lọc lịch sử thanh toán"
      className="w-full bg-surface-card border border-brand-200 rounded-sm p-4 shadow-soft-xs flex flex-col lg:flex-row items-stretch lg:items-center gap-3 sm:gap-4"
    >
      <div className="flex-1 min-w-0 relative">
        <label htmlFor="payment-history-search" className="sr-only">
          Tìm theo mã hóa đơn hoặc phòng
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center"
        >
          <img src={searchSvg} alt="" className="block shrink-0" />
        </span>
        <input
          id="payment-history-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo mã hóa đơn, phòng..."
          className="w-full h-11 pl-10 pr-4 rounded-sm bg-surface-card border border-brand-200 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative sm:min-w-[160px]">
          <label htmlFor="payment-history-period-filter" className="sr-only">
            Lọc theo kỳ thanh toán
          </label>
          <select
            id="payment-history-period-filter"
            value={periodFilter}
            onChange={(e) => onPeriodChange(e.target.value)}
            className="w-full h-11 appearance-none py-2.5 pl-4 pr-9 leading-5 rounded-sm bg-surface-card border border-brand-200 text-sm text-text-primary cursor-pointer transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          >
            {periodOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center"
          >
            <img src={dropdownChevronSvg} alt="" className="block shrink-0" />
          </span>
        </div>

        <div className="relative sm:min-w-[170px]">
          <label htmlFor="payment-history-status-filter" className="sr-only">
            Lọc theo kết quả xác nhận
          </label>
          <select
            id="payment-history-status-filter"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as PaymentHistoryFilterStatus)}
            className="w-full h-11 appearance-none py-2.5 pl-4 pr-9 leading-5 rounded-sm bg-surface-card border border-brand-200 text-sm text-text-primary cursor-pointer transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center"
          >
            <img src={dropdownChevronSvg} alt="" className="block shrink-0" />
          </span>
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
          className="h-11 px-3.5 rounded-sm bg-surface-card border border-brand-200 inline-flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wide text-text-secondary whitespace-nowrap transition-colors hover:bg-brand-50 hover:text-brand-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={filterResetSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <span>Đặt lại</span>
        </button>
      </div>
    </section>
  );
};

export default PaymentHistoryFilterBar;
