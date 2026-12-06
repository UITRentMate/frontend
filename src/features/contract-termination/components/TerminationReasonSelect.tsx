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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const selectedOption = listRef.current?.querySelector<HTMLButtonElement>(
      '[aria-selected="true"]'
    );
    (selectedOption ?? listRef.current?.querySelector<HTMLButtonElement>('button'))?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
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
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen && !disabled}
        aria-controls={isOpen && !disabled ? 'termination-reason-options' : undefined}
        aria-labelledby="termination-reason-label termination-reason-value"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        className="w-full h-11 px-4 rounded-sm border border-border-subtle bg-brand-50/70 hover:bg-brand-50 focus:bg-surface-card text-sm text-left flex items-center justify-between gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span
          id="termination-reason-value"
          className={selectedValue ? 'text-text-primary' : 'text-text-muted'}
        >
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
          ref={listRef}
          id="termination-reason-options"
          role="listbox"
          aria-labelledby="termination-reason-label"
          onKeyDown={(event) => {
            if (event.key === 'Tab') {
              setIsOpen(false);
              return;
            }
            const navigationKeys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
            if (!navigationKeys.includes(event.key)) return;
            event.preventDefault();
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>('button')
            );
            if (buttons.length === 0) return;
            const currentIndex = buttons.findIndex((button) => button === document.activeElement);
            const nextIndex = event.key === 'Home' ? 0
              : event.key === 'End' ? buttons.length - 1
              : currentIndex === -1
                ? (event.key === 'ArrowDown' ? 0 : buttons.length - 1)
                : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
            buttons[nextIndex]?.focus();
          }}
          className="absolute left-0 right-0 top-full mt-1 z-20 bg-surface-card border border-border-subtle rounded-sm shadow-soft-md py-1 max-h-60 overflow-auto"
        >
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            return (
              <li key={option.value || 'empty'} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => {
                    onSelect(option.value);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`w-full px-4 py-2 text-left text-sm cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-brand-500 ${
                    isSelected
                      ? 'bg-brand-50 text-brand-500 font-semibold'
                      : 'text-text-primary hover:bg-canvas'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default TerminationReasonSelect;
