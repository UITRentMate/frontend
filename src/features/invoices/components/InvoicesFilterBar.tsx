import React from 'react';

import { RotateCcwIcon, SearchIcon } from '@/components/ui/icons';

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
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="invoices-search-input" className="sr-only">
            Tìm theo mã hóa đơn
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-muted"
          >
            <SearchIcon className="w-4 h-4 shrink-0" />
          </span>
          <input
            id="invoices-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã hóa đơn..."
            className="w-full h-11 pl-10 pr-4 rounded-sm bg-canvas border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-stretch lg:items-center gap-2.5 shrink-0">
          <InvoiceFilterDropdown
            id="invoices-room-filter"
            ariaLabelPrefix="Lọc theo phòng thuê"
            selectedValue={contractFilter}
            options={contractOptions}
            onSelect={onContractChange}
            className="lg:min-w-[235px]"
          />

          <InvoiceFilterDropdown
            id="invoices-month-filter"
            ariaLabelPrefix="Lọc theo kỳ thanh toán"
            selectedValue={billingMonthFilter}
            options={billingMonthOptions}
            onSelect={onBillingMonthChange}
            className="lg:min-w-[165px]"
          />

          <InvoiceFilterDropdown
            id="invoices-status-filter"
            ariaLabelPrefix="Lọc theo trạng thái hóa đơn"
            selectedValue={statusFilter}
            options={statusOptions}
            onSelect={onStatusChange}
            className="lg:min-w-[190px]"
          />

          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className="h-11 px-3.5 rounded-sm border border-border-subtle bg-surface-card text-sm font-medium text-text-secondary inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <RotateCcwIcon className="w-3.5 h-3.5 shrink-0" />
            <span>Xóa lọc</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default InvoicesFilterBar;
