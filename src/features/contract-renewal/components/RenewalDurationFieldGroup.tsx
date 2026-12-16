import React, { useRef } from 'react';

import durationClockSvg from '@/assets/contract-renewal/duration-clock.svg';
import helperCaretSvg from '@/assets/contract-renewal/helper-caret.svg';
import inputCalendarSvg from '@/assets/contract-renewal/input-calendar.svg';

import type { RenewalDurationFieldGroupProps } from '../types';

export const RenewalDurationFieldGroup: React.FC<RenewalDurationFieldGroupProps> = ({
  currentEndDate,
  presetOptions,
  selectedPresetMonths,
  proposedEndDate,
  dateError,
  estimatedDurationText,
  disabled,
  onSelectPreset,
  onProposedEndDateChange,
  onProposedEndDateBlur,
}) => {
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleRadioKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || presetOptions.length === 0) return;
    const isNext = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const isPrev = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    if (!isNext && !isPrev) return;

    event.preventDefault();
    const currentIdx = presetOptions.findIndex((opt) => opt.months === selectedPresetMonths);
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx =
      (baseIdx + (isNext ? 1 : -1) + presetOptions.length) % presetOptions.length;
    const nextOption = presetOptions[nextIdx];
    if (nextOption) {
      onSelectPreset(nextOption.months);
      radioRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <span className="text-xs font-semibold text-text-primary">Chọn nhanh thời hạn:</span>
          <div
            role="radiogroup"
            aria-label="Chọn nhanh thời hạn gia hạn"
            onKeyDown={handleRadioKeyDown}
            className="flex flex-wrap items-center gap-2"
          >
            {presetOptions.map((option, index) => {
              const isSelected = selectedPresetMonths === option.months;
              const isFocusable = isSelected || (selectedPresetMonths === null && index === 0);
              return (
                <button
                  key={option.months}
                  ref={(el) => {
                    radioRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isFocusable ? 0 : -1}
                  disabled={disabled}
                  onClick={() => onSelectPreset(option.months)}
                  className={`px-3.5 py-1.5 rounded-pill border text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    isSelected
                      ? 'bg-brand-50 border-brand-500 text-brand-500 font-semibold shadow-soft-xs'
                      : 'bg-canvas border-border-subtle text-text-secondary font-medium hover:border-brand-300'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <label htmlFor="proposed-end-date" className="text-xs font-semibold text-text-primary">
            <span>Ngày kết thúc mong muốn </span>
            <span className="text-danger">*</span>
          </label>
          <span className="text-xs text-text-muted">Định dạng: DD/MM/YYYY</span>
        </div>

        <div className="relative flex items-center w-full">
          <img
            src={inputCalendarSvg}
            alt=""
            aria-hidden="true"
            className="absolute left-4 pointer-events-none shrink-0"
          />
          <input
            id="proposed-end-date"
            type="text"
            inputMode="numeric"
            value={proposedEndDate}
            disabled={disabled}
            onChange={(e) => onProposedEndDateChange(e.target.value)}
            onBlur={onProposedEndDateBlur}
            placeholder="Ví dụ: 31/10/2028"
            aria-invalid={Boolean(dateError)}
            aria-describedby={dateError ? 'proposed-end-date-error' : 'proposed-end-date-hint'}
            className={`w-full h-11 pl-11 pr-4 rounded-sm border bg-brand-50/70 focus:bg-surface-card text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              dateError
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border-subtle focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
        </div>

        {dateError ? (
          <p id="proposed-end-date-error" role="alert" className="text-xs font-medium text-danger">
            {dateError}
          </p>
        ) : (
          <p
            id="proposed-end-date-hint"
            className="inline-flex items-center gap-1.5 text-xs text-text-secondary pt-0.5"
          >
            <img src={helperCaretSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span>Ngày kết thúc mới phải sau ngày kết thúc hiện tại ({currentEndDate}).</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-text-primary">Thời gian gia hạn dự kiến</span>
        <div
          aria-live="polite"
          className="bg-brand-50/70 border border-brand-100 rounded-sm p-3 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="inline-flex items-center gap-2">
            <img src={durationClockSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span className="text-xs font-semibold text-brand-800">
              {estimatedDurationText
                ? `Thời gian gia hạn dự kiến: ${estimatedDurationText}`
                : 'Chọn nhanh thời hạn hoặc nhập ngày kết thúc hợp lệ để tự động tính'}
            </span>
          </div>
          <span className="bg-brand-200/80 text-brand-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm shrink-0">
            Tự động tính
          </span>
        </div>
        <p className="text-xs text-text-muted leading-relaxed">
          Hệ thống tự động so sánh mốc ngày kết thúc hiện tại để hiển thị số tháng dự kiến cho cả
          hai bên.
        </p>
      </div>
    </div>
  );
};

export default RenewalDurationFieldGroup;
