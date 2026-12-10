import React from 'react';
import { RotateCcw, Search } from 'lucide-react';

import { ComplaintStatusDropdown } from './ComplaintStatusDropdown';
import type { ComplaintsFilterBarProps } from '../types';

export const ComplaintsFilterBar: React.FC<ComplaintsFilterBarProps> = ({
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
      aria-label="Tìm kiếm và lọc khiếu nại"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-3.5 sm:p-4 shadow-soft-xs"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="complaints-search-input" className="sr-only">
            Tìm theo mã khiếu nại, tiêu đề
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-disabled"
          >
            <Search className="w-4 h-4 shrink-0" />
          </span>
          <input
            id="complaints-search-input"
            type="search"
            maxLength={100}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã khiếu nại, tiêu đề..."
            className="w-full h-10 pl-10 pr-3.5 rounded-sm bg-surface-card border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ComplaintStatusDropdown
            statusFilter={statusFilter}
            statusOptions={statusOptions}
            onStatusChange={onStatusChange}
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="h-10 px-3 rounded-sm border border-border-subtle bg-surface-card hover:bg-canvas text-xs sm:text-sm font-medium text-text-secondary hover:text-brand-500 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Xóa lọc</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default ComplaintsFilterBar;
