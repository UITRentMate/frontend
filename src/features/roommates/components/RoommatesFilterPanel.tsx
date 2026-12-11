import React from 'react';
import { CheckCircle2, Info, SlidersHorizontal } from 'lucide-react';

import Button from '@/components/ui/Button';

import {
  ROOMMATE_AREA_OPTIONS,
  ROOMMATE_BUDGET_STEP,
  ROOMMATE_LIFESTYLE_OPTIONS,
  ROOMMATE_MAX_BUDGET,
  ROOMMATE_MIN_BUDGET,
} from '../constants';
import { formatRoommateBudgetVnd } from '../utils/validation';
import type {
  RoommateBudgetSliderProps,
  RoommateGenderRadioGroupProps,
  RoommateLifestyleCheckboxesProps,
  RoommatesFilterPanelProps,
} from '../types';

const GenderRadioGroup: React.FC<RoommateGenderRadioGroupProps> = ({
  value,
  disabled,
  onChange,
}) => {
  const groupName = React.useId();
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-bold tracking-wider uppercase text-text-muted">
        Giới tính mong muốn
      </span>
      <div
        role="radiogroup"
        aria-label="Giới tính mong muốn"
        className="grid grid-cols-2 rounded-sm border border-border-subtle bg-canvas/60 p-1 gap-1"
      >
        {[
          { value: 'MALE' as const, label: 'Nam' },
          { value: 'FEMALE' as const, label: 'Nữ' },
        ].map((option) => {
          const isSelected = value === option.value;
          return (
            <label
              key={option.value}
              className={`h-8 flex items-center justify-center rounded-xs text-xs sm:text-sm transition-colors cursor-pointer has-[:disabled]:cursor-not-allowed has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500 ${
                isSelected
                  ? 'bg-surface-card text-brand-600 font-semibold shadow-soft-xs border border-brand-100'
                  : 'text-text-secondary hover:text-text-primary font-medium'
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name={groupName}
                value={option.value}
                checked={isSelected}
                disabled={disabled}
                onChange={() => onChange(option.value)}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </div>
  );
};

const BudgetRangeSlider: React.FC<RoommateBudgetSliderProps> = ({
  value,
  disabled,
  onChange,
}) => {
  const sliderId = React.useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={sliderId}
          className="text-[11px] font-bold tracking-wider uppercase text-text-muted leading-tight"
        >
          Ngân sách tối đa
        </label>
        <span className="px-2.5 py-1 rounded-xs bg-brand-50 border border-brand-100 text-brand-600 text-xs font-bold whitespace-nowrap">
          {formatRoommateBudgetVnd(value)} đ/tháng
        </span>
      </div>
      <input
        id={sliderId}
        type="range"
        min={ROOMMATE_MIN_BUDGET}
        max={ROOMMATE_MAX_BUDGET}
        step={ROOMMATE_BUDGET_STEP}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-brand-500 cursor-pointer disabled:cursor-not-allowed"
      />
      <div className="flex items-center justify-between text-[11px] text-text-muted">
        <span>1.5 tr</span>
        <span>8.0 tr</span>
      </div>
    </div>
  );
};

const LifestyleCheckboxes: React.FC<RoommateLifestyleCheckboxesProps> = ({
  selected,
  disabled,
  onToggle,
}) => (
  <fieldset className="flex flex-col gap-2">
    <legend className="text-[11px] font-bold tracking-wider uppercase text-text-muted mb-1">
      Lối sống ưu tiên
    </legend>
    <div className="flex flex-col gap-2">
      {ROOMMATE_LIFESTYLE_OPTIONS.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <label
            key={option.value}
            className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-text-primary cursor-pointer select-none"
          >
            <input
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={() => onToggle(option.value)}
              className="w-4 h-4 rounded-xs border-border-subtle text-brand-500 accent-brand-500 cursor-pointer disabled:cursor-not-allowed"
            />
            <span>{option.label}</span>
          </label>
        );
      })}
    </div>
  </fieldset>
);

/**
 * Left-hand draft filter sidebar with mandatory gender/budget controls and apply/reset actions.
 */
export const RoommatesFilterPanel: React.FC<RoommatesFilterPanelProps> = ({
  draftFilters,
  hasCustomDraft,
  disabled = false,
  onGenderChange,
  onBudgetChange,
  onAreaChange,
  onToggleLifestyle,
  onApplyFilters,
  onResetFilters,
}) => (
  <aside
    aria-label="Bộ lọc tìm kiếm bạn ở ghép"
    className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col gap-5"
  >
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
        <h2 className="font-heading text-base font-bold text-text-primary">Bộ lọc tìm kiếm</h2>
      </div>
      <button
        type="button"
        onClick={onResetFilters}
        disabled={disabled || !hasCustomDraft}
        className="text-xs font-medium text-text-muted hover:text-brand-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        Xóa bộ lọc
      </button>
    </div>

    <div className="rounded-md border border-warning-border bg-warning-soft p-3 flex items-start gap-2 text-xs text-warning-text leading-relaxed">
      <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>Giới tính và ngân sách là điều kiện lọc bắt buộc để đảm bảo an toàn &amp; sự phù hợp.</span>
    </div>

    <RoommateFilterFields
      draftFilters={draftFilters}
      disabled={disabled}
      onGenderChange={onGenderChange}
      onBudgetChange={onBudgetChange}
      onAreaChange={onAreaChange}
      onToggleLifestyle={onToggleLifestyle}
    />

    <Button
      type="button"
      variant="primary"
      size="md"
      disabled={disabled}
      onClick={onApplyFilters}
      className="w-full inline-flex items-center justify-center gap-2"
    >
      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Áp dụng bộ lọc</span>
    </Button>
  </aside>
);

type RoommateFilterFieldsProps = Omit<
  RoommatesFilterPanelProps,
  'hasCustomDraft' | 'onApplyFilters' | 'onResetFilters'
>;

export const RoommateFilterFields: React.FC<RoommateFilterFieldsProps> = ({
  draftFilters,
  disabled,
  onGenderChange,
  onBudgetChange,
  onAreaChange,
  onToggleLifestyle,
}) => {
  const areaId = React.useId();

  return (
    <div className="flex flex-col gap-5">
      <GenderRadioGroup
        value={draftFilters.gender}
        disabled={disabled}
        onChange={onGenderChange}
      />

      <BudgetRangeSlider
        value={draftFilters.maxBudget}
        disabled={disabled}
        onChange={onBudgetChange}
      />

      <div className="flex flex-col gap-2">
        <label
          htmlFor={areaId}
          className="text-[11px] font-bold tracking-wider uppercase text-text-muted"
        >
          Khu vực sinh sống
        </label>
        <select
          id={areaId}
          value={draftFilters.area}
          disabled={disabled}
          onChange={(event) => onAreaChange(event.target.value)}
          className="w-full h-10 px-3 rounded-sm bg-surface-card border border-border-subtle text-sm text-text-primary focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20 disabled:opacity-60"
        >
          {ROOMMATE_AREA_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <LifestyleCheckboxes
        selected={draftFilters.lifestyles}
        disabled={disabled}
        onToggle={onToggleLifestyle}
      />

    </div>
  );
};

export default RoommatesFilterPanel;
