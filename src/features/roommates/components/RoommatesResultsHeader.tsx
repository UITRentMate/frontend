import React from 'react';

import { ROOMMATE_SORT_OPTIONS } from '../constants';
import type { RoommateSortOption, RoommatesResultsHeaderProps } from '../types';

/**
 * Top bar above candidate list showing matched count and sort selector.
 */
export const RoommatesResultsHeader: React.FC<RoommatesResultsHeaderProps> = ({
  total,
  sortBy,
  onSortChange,
}) => (
  <div className="bg-surface-card border border-border-subtle rounded-lg px-5 py-3.5 shadow-soft-xs flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <h2 className="font-heading text-base font-bold text-text-primary">Ứng viên phù hợp</h2>
      <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-pill bg-brand-50 border border-brand-100 text-brand-600 text-xs font-semibold tabular-nums">
        {total}
      </span>
    </div>

    <div className="flex items-center gap-2">
      <label htmlFor="roommates-sort-select" className="text-xs text-text-muted whitespace-nowrap">
        Sắp xếp theo:
      </label>
      <select
        id="roommates-sort-select"
        value={sortBy}
        onChange={(event) => onSortChange(event.target.value as RoommateSortOption)}
        className="h-9 px-3 rounded-sm bg-canvas/50 border border-border-subtle text-xs sm:text-sm font-medium text-text-primary focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
      >
        {ROOMMATE_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export default RoommatesResultsHeader;
