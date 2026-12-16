import React, { useEffect, useRef, useState } from 'react';

import dropdownChevronSvg from '@/assets/invoices/dropdown-chevron.svg';

import type { InvoiceFilterDropdownProps } from '../types';

export function InvoiceFilterDropdown<T extends string = string>({
  id,
  ariaLabelPrefix,
  selectedValue,
  options,
  onSelect,
  className = '',
}: InvoiceFilterDropdownProps<T>): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === selectedValue)
  );
  const selectedLabel = options[selectedIndex]?.label || options[0]?.label || '';
  const listboxId = `${id}-listbox`;

  const close = (restoreFocus: boolean) => {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    optionRefs.current[selectedIndex]?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isOpen, selectedIndex]);

  const focusOption = (index: number) => {
    const count = options.length;
    if (count === 0) return;
    optionRefs.current[(index + count) % count]?.focus();
  };

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const currentIndex = optionRefs.current.findIndex((el) => el === document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption(currentIndex === -1 ? 0 : currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption(currentIndex === -1 ? options.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(options.length - 1);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      close(event.key === 'Escape');
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={`${ariaLabelPrefix}: ${selectedLabel}`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className="w-full h-11 pl-3.5 pr-9 rounded-sm bg-surface-card border border-border-subtle text-sm font-normal text-text-primary flex items-center justify-between cursor-pointer transition-colors hover:border-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span className="truncate">{selectedLabel}</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center"
        >
          <img
            src={dropdownChevronSvg}
            alt=""
            className={`block shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          onKeyDown={handleListKeyDown}
          className="absolute right-0 left-0 z-30 mt-1.5 py-1 rounded-md bg-surface-card border border-border-subtle shadow-soft-md max-h-64 overflow-y-auto"
        >
          {options.map((opt, index) => {
            const isSelected = opt.value === selectedValue;
            return (
              <li key={opt.value} role="none">
                <button
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => {
                    onSelect(opt.value);
                    close(true);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-brand-50 ${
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
  );
}

export default InvoiceFilterDropdown;
