import React from 'react';

import searchIcon from '@/assets/contracts/80415.svg';
import resetFilterIcon from '@/assets/contracts/9a2b4.svg';

import { ContractStatusDropdown } from './ContractStatusDropdown';
import type { ContractsFilterBarProps } from '../types';

export const ContractsFilterBar: React.FC<ContractsFilterBarProps> = ({
  searchQuery,
  statusFilter,
  statusOptions,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onResetFilters,
}) => {
  return (
    <section
      aria-label="Tìm kiếm và lọc hợp đồng"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs"
    >
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="contracts-search-input" className="sr-only">
            Tìm theo mã phòng, tên khu trọ hoặc tên khách thuê
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center"
          >
            <img src={searchIcon} alt="" aria-hidden="true" className="shrink-0" />
          </span>
          <input
            id="contracts-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã phòng, tên khu trọ hoặc tên khách thuê..."
            className="w-full h-11 pl-10 pr-4 rounded-sm bg-canvas border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <ContractStatusDropdown
            statusFilter={statusFilter}
            statusOptions={statusOptions}
            onStatusChange={onStatusChange}
          />

          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className="h-11 px-4 rounded-sm border border-border-subtle bg-surface-card text-sm font-medium text-text-secondary inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={resetFilterIcon} alt="" aria-hidden="true" className="shrink-0" />
            <span>Xóa lọc</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ContractsFilterBar;
