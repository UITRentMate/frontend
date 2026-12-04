import React, { useEffect, useRef, useState } from 'react';

import searchIcon from '@/assets/contracts/80415.svg';
import chevronDownIcon from '@/assets/contracts/dd651.svg';
import resetFilterIcon from '@/assets/contracts/9a2b4.svg';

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
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedLabel =
    statusOptions.find((opt) => opt.value === statusFilter)?.label || 'Tất cả trạng thái';

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <section
      aria-label="Tìm kiếm và lọc hợp đồng"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs"
    >
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="contracts-search-input" className="sr-only">
            Tìm theo mã hợp đồng hoặc tên phòng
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
            placeholder="Tìm theo mã hợp đồng hoặc tên phòng..."
            className="w-full h-11 pl-10 pr-4 rounded-sm bg-canvas border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div ref={dropdownRef} className="relative sm:min-w-[210px]">
            <button
              id="contracts-status-trigger"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-label={`Lọc theo trạng thái hợp đồng: ${selectedLabel}`}
              onClick={() => setIsOpen((prev) => !prev)}
              className="w-full h-11 pl-3.5 pr-9 rounded-sm bg-canvas border border-border-subtle text-sm font-medium text-text-primary flex items-center justify-between cursor-pointer transition-colors hover:border-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span className="truncate">{selectedLabel}</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center"
              >
                <img
                  src={chevronDownIcon}
                  alt=""
                  aria-hidden="true"
                  className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </span>
            </button>

            {isOpen && (
              <ul
                role="listbox"
                aria-labelledby="contracts-status-trigger"
                className="absolute right-0 left-0 z-30 mt-1.5 py-1 rounded-md bg-surface-card border border-border-subtle shadow-soft-md"
              >
                {statusOptions.map((opt) => {
                  const isSelected = opt.value === statusFilter;
                  return (
                    <li key={opt.value} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => {
                          onStatusChange(opt.value);
                          setIsOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-brand-50 text-brand-500 font-semibold'
                            : 'text-text-primary hover:bg-canvas'
                        }`}
                      >
                        {opt.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onResetFilters();
            }}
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
