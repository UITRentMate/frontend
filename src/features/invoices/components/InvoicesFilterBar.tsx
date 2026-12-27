import React from 'react';

import filterClearSvg from '@/assets/invoices/filter-clear.svg';
import searchMagnifierSvg from '@/assets/invoices/search-magnifier.svg';

import { InvoiceFilterDropdown } from './InvoiceFilterDropdown';
import type { InvoicesFilterBarProps } from '../types';

export const InvoicesFilterBar: React.FC<InvoicesFilterBarProps> = ({
  searchQuery,
  contractFilter,
  billingMonthFilter,
  statusFilter,
  contractOptions,
  billingMonthOptions,
  statusOptions,
  hasActiveFilters,
  onSearchChange,
  onContractChange,
  onBillingMonthChange,
  onStatusChange,
  onResetFilters,
}) => {
  return (
    <section
      aria-label="Tìm kiếm và lọc hóa đơn"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-center gap-3">
        <div className="relative sm:col-span-2 lg:col-span-4 min-w-0">
          <label htmlFor="invoices-search-input" className="sr-only">
            Tìm theo mã hóa đơn
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center"
          >
            <img src={searchMagnifierSvg} alt="" className="block shrink-0" />
          </span>
          <input
            id="invoices-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã hóa đơn..."
            className="w-full h-11 pl-10 pr-3.5 rounded-sm bg-surface-card border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <InvoiceFilterDropdown
          id="invoices-room-filter"
          ariaLabelPrefix="Lọc theo phòng thuê"
          selectedValue={contractFilter}
          options={contractOptions}
          onSelect={onContractChange}
          className="lg:col-span-3"
        />

        <InvoiceFilterDropdown
          id="invoices-month-filter"
          ariaLabelPrefix="Lọc theo kỳ thanh toán"
          selectedValue={billingMonthFilter}
          options={billingMonthOptions}
          onSelect={onBillingMonthChange}
          className="lg:col-span-2"
        />

        <InvoiceFilterDropdown
          id="invoices-status-filter"
          ariaLabelPrefix="Lọc theo trạng thái hóa đơn"
          selectedValue={statusFilter}
          options={statusOptions}
          onSelect={onStatusChange}
          className="lg:col-span-2"
        />

        <div className="sm:col-span-2 lg:col-span-1 flex items-center justify-end">
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className="h-9 px-1.5 rounded-xs text-sm font-medium text-text-secondary inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors hover:text-brand-500 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={filterClearSvg} alt="" aria-hidden="true" className="block shrink-0" />
            <span>Xóa lọc</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default InvoicesFilterBar;
