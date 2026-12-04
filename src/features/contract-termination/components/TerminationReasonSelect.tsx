import React, { useEffect, useRef, useState } from 'react';

import dropdownChevronSvg from '@/assets/contract-termination/dropdown-chevron.svg';

import type { TerminationReasonSelectProps } from '../types';

export const TerminationReasonSelect: React.FC<TerminationReasonSelectProps> = ({
  options,
  selectedValue,
  disabled,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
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

  const currentOption = options.find((opt) => opt.value === selectedValue) ?? options[0];

  return (
    <div ref={containerRef} className="relative flex flex-col gap-2 w-full">
      <span id="termination-reason-label" className="text-sm font-semibold text-text-primary">
        <span>Lý do trả phòng </span>
        <span className="text-xs font-normal text-text-secondary">(Không bắt buộc)</span>
      </span>

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby="termination-reason-label"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full h-11 px-4 rounded-sm border border-border-subtle bg-brand-50/70 hover:bg-brand-50 focus:bg-surface-card text-sm text-left flex items-center justify-between gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span className={selectedValue ? 'text-text-primary' : 'text-text-muted'}>
          {currentOption?.label}
        </span>
        <img
          src={dropdownChevronSvg}
          alt=""
          aria-hidden="true"
          className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && !disabled && (
        <ul
          role="listbox"
          aria-labelledby="termination-reason-label"
          className="absolute left-0 right-0 top-full mt-1 z-20 bg-surface-card border border-border-subtle rounded-sm shadow-soft-md py-1 max-h-60 overflow-auto"
        >
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            return (
              <li
                key={option.value || 'empty'}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelect(option.value);
                  setIsOpen(false);
                }}
                className={`px-4 py-2 text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-brand-50 text-brand-500 font-semibold'
                    : 'text-text-primary hover:bg-canvas'
                }`}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default TerminationReasonSelect;
