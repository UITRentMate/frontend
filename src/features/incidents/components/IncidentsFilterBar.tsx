import React from 'react';
import { RotateCcw, Search } from 'lucide-react';

import type { IncidentsFilterBarProps } from '../types';

export const IncidentsFilterBar: React.FC<IncidentsFilterBarProps> = ({
  searchQuery,
  statusFilter,
  statusTabs,
  statusCounts,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onResetFilters,
}) => {
  return (
    <section
      aria-label="Tìm kiếm và lọc sự cố"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-3.5 sm:p-4 shadow-soft-xs"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="incidents-search-input" className="sr-only">
            Tìm theo mã sự cố hoặc tiêu đề
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-disabled"
          >
            <Search className="w-4 h-4 shrink-0" />
          </span>
          <input
            id="incidents-search-input"
            type="search"
            maxLength={100}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã sự cố hoặc tiêu đề..."
            className="w-full h-10 pl-10 pr-3.5 rounded-sm bg-surface-card border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Lọc theo trạng thái sự cố"
            className="flex flex-wrap items-center gap-1 rounded-md bg-canvas/70 border border-border-subtle p-1"
          >
            {statusTabs.map((tab) => {
              const isSelected = statusFilter === tab.value;
              const count = statusCounts[tab.value] ?? 0;

              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onStatusChange(tab.value)}
                  className={`px-3 py-1.5 rounded-sm border text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    isSelected
                      ? 'bg-surface-card border-brand-200 text-brand-600 font-semibold shadow-soft-xs'
                      : count === 0
                        ? 'border-transparent text-text-muted hover:text-text-primary hover:bg-surface-card/70 font-medium'
                        : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-card/80 font-medium'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="h-9 px-2.5 rounded-sm text-xs font-medium text-text-secondary hover:text-brand-500 hover:bg-canvas inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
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

export default IncidentsFilterBar;
