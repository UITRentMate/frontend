import React from 'react';
import { RotateCcw, Search } from 'lucide-react';

import type { MessagesFilterBarProps } from '../types';

export const MessagesFilterBar: React.FC<MessagesFilterBarProps> = ({
  searchQuery,
  categoryFilter,
  categoryTabs,
  categoryCounts,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onResetFilters,
}) => {
  return (
    <section
      aria-label="Tìm kiếm và lọc tin nhắn"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-3.5 sm:p-4 shadow-soft-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0 lg:max-w-md">
          <label htmlFor="messages-search-input" className="sr-only">
            Tìm theo tên hoặc nội dung tin nhắn
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-disabled"
          >
            <Search className="w-4 h-4 shrink-0" />
          </span>
          <input
            id="messages-search-input"
            type="search"
            maxLength={100}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên hoặc nội dung tin nhắn"
            className="w-full h-10 pl-10 pr-3.5 rounded-sm bg-canvas/50 border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Lọc theo nhóm hội thoại"
            className="flex flex-wrap items-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const isSelected = categoryFilter === tab.value;
              const count = Object.hasOwn(categoryCounts, tab.value)
                ? categoryCounts[tab.value]
                : undefined;

              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onCategoryChange(tab.value)}
                  className={`h-9 px-3.5 rounded-sm border text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    isSelected
                      ? 'bg-brand-500 border-brand-500 text-white font-semibold shadow-soft-xs'
                      : 'bg-surface-card border-border-subtle text-text-secondary hover:text-text-primary hover:bg-canvas font-medium'
                  }`}
                >
                  {typeof count === 'number' ? `${tab.label} (${count})` : tab.label}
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

export default MessagesFilterBar;
