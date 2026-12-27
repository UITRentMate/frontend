import React from 'react';

import { ROOMMATE_DEV_SCENARIO_OPTIONS } from '../constants';
import type { RoommateDevScenarioBarProps } from '../types';

/**
 * Dev-only scenario switcher bar; tree-shaken out of production bundles.
 */
export const RoommatesDevScenarioBar: React.FC<RoommateDevScenarioBarProps> = ({
  activeScenario,
  totalCandidates,
  onScenarioChange,
}) => (
  <div
    role="group"
    aria-label="Kịch bản dữ liệu mẫu tìm bạn ở ghép"
    className="inline-flex flex-wrap items-center gap-1 rounded-md border border-border-subtle bg-surface-card p-1 shadow-soft-xs text-xs"
  >
    <span className="px-2 text-text-muted font-medium">Demo:</span>
    {ROOMMATE_DEV_SCENARIO_OPTIONS.map((option) => {
      const isSelected = activeScenario === option.value;
      const label =
        option.value === 'DEFAULT'
          ? `${option.label} (${totalCandidates})`
          : option.label;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={isSelected}
          onClick={() => onScenarioChange(option.value)}
          className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer whitespace-nowrap ${
            isSelected
              ? 'bg-brand-50 text-brand-600 font-semibold border border-brand-100'
              : 'text-text-secondary hover:bg-canvas hover:text-text-primary font-medium'
          }`}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export default RoommatesDevScenarioBar;
