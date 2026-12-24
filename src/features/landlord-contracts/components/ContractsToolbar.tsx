import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';

import {
  CONTRACT_DURATION_OPTIONS,
  CONTRACT_TAB_OPTIONS,
} from '../constants';
import type { ContractDurationFilter, ContractsToolbarProps } from '../types';

export const ContractsToolbar: React.FC<ContractsToolbarProps> = ({
  activeTab,
  tabCounts,
  searchQuery,
  durationFilter,
  floorFilter,
  floors,
  onTabChange,
  onSearchChange,
  onDurationFilterChange,
  onFloorFilterChange,
  onResetFilters,
}) => {
  const hasSecondaryFilter =
    searchQuery.trim() !== '' || durationFilter !== 'all' || floorFilter !== 'all';

  return (
    <section
      aria-label="Bộ lọc danh sách hợp đồng"
      className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm xl:flex-row xl:items-center xl:justify-between"
    >
      <div
        role="tablist"
        aria-label="Trạng thái hợp đồng"
        className="flex flex-wrap items-center gap-1.5 min-w-0"
      >
        {CONTRACT_TAB_OPTIONS.map((tab) => {
          const isActive = activeTab === tab.key;
          const count = tabCounts[tab.key];
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'border-brand-600 bg-brand-500 font-bold text-white shadow-soft-md hover:bg-brand-600'
                  : 'border-slate-200/80 bg-slate-50/90 font-medium text-text-secondary hover:border-brand-300 hover:bg-brand-50 hover:font-semibold hover:text-brand-600 hover:shadow-soft-sm'
              }`}
            >
              {tab.dotColor && (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    isActive ? 'bg-white' : tab.dotColor
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>{tab.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-text-muted'
                }`}
              >
                {String(count).padStart(2, '0')}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0 xl:flex-nowrap">
        <div className="relative min-w-[180px] flex-1 sm:w-44 2xl:w-52 sm:flex-none">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm mã HĐ, tên, phòng..."
            aria-label="Tìm hợp đồng theo mã hợp đồng, tên người thuê hoặc số phòng"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs font-medium text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Lọc theo thời hạn hợp đồng"
          value={durationFilter}
          onChange={(event) =>
            onDurationFilterChange(event.target.value as ContractDurationFilter)
          }
          className="h-9 shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-text-primary hover:border-brand-300 focus:border-brand-500 focus:outline-none cursor-pointer"
        >
          {CONTRACT_DURATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="relative flex shrink-0 items-center">
          <Filter
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-text-muted"
            aria-hidden="true"
          />
          <select
            aria-label="Lọc theo tầng"
            value={floorFilter}
            onChange={(event) => onFloorFilterChange(event.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white pl-7 pr-2.5 text-xs font-semibold text-text-primary hover:border-brand-300 focus:border-brand-500 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả tầng</option>
            {floors.map((floor) => (
              <option key={floor} value={String(floor)}>
                Tầng {floor}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={!hasSecondaryFilter && activeTab === 'all'}
          onClick={onResetFilters}
          title="Đặt lại bộ lọc"
          aria-label="Đặt lại bộ lọc"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-text-secondary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
