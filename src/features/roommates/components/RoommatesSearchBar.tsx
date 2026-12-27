import React from 'react';
import { Search } from 'lucide-react';

import type { RoommatesSearchBarProps } from '../types';

/**
 * Full-width search input filtering candidates by university or hometown.
 */
export const RoommatesSearchBar: React.FC<RoommatesSearchBarProps> = ({
  value,
  onChange,
}) => (
  <section
    aria-label="Tìm kiếm bạn ở ghép"
    className="w-full bg-surface-card border border-border-subtle rounded-lg p-3 sm:p-3.5 shadow-soft-xs"
  >
    <div className="relative">
      <label htmlFor="roommates-search-input" className="sr-only">
        Tìm theo trường đại học hoặc quê quán
      </label>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-disabled"
      >
        <Search className="w-4 h-4 shrink-0" />
      </span>
      <input
        id="roommates-search-input"
        type="search"
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Tìm theo trường đại học hoặc quê quán"
        className="w-full h-10 pl-10 pr-3.5 rounded-sm bg-canvas/50 border border-border-subtle text-sm text-text-primary placeholder:text-text-disabled transition-colors focus:bg-surface-card focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20"
      />
    </div>
  </section>
);

export default RoommatesSearchBar;
