import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import type { ComplaintStatusDropdownProps } from '../types';

export const ComplaintStatusDropdown: React.FC<ComplaintStatusDropdownProps> = ({
  statusFilter,
  statusOptions,
  onStatusChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    statusOptions.findIndex((opt) => opt.value === statusFilter)
  );
  const selectedLabel = statusOptions[selectedIndex]?.label || 'Tất cả trạng thái khiếu nại';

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
    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleDocumentKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleDocumentKeyDown);
    };
  }, [isOpen, selectedIndex]);

  const focusOption = (index: number) => {
    const count = statusOptions.length;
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
      focusOption(currentIndex === -1 ? statusOptions.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(statusOptions.length - 1);
    } else if (event.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative sm:min-w-[240px]">
      <button
        ref={triggerRef}
        id="complaints-status-trigger"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="complaints-status-listbox"
        aria-label={`Lọc theo trạng thái khiếu nại: ${selectedLabel}`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className="w-full h-10 pl-3.5 pr-9 rounded-sm bg-surface-card border border-border-subtle text-sm font-medium text-text-primary flex items-center justify-between cursor-pointer transition-colors hover:border-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span className="truncate">{selectedLabel}</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-text-muted"
        >
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && (
        <ul
          id="complaints-status-listbox"
          role="listbox"
          aria-labelledby="complaints-status-trigger"
          onKeyDown={handleListKeyDown}
          className="absolute right-0 left-0 z-30 mt-1.5 py-1 rounded-md bg-surface-card border border-border-subtle shadow-soft-md"
        >
          {statusOptions.map((opt, index) => {
            const isSelected = opt.value === statusFilter;
            return (
              <li key={opt.value} role="none">
                <button
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onStatusChange(opt.value);
                    close(true);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-500 ${
                    isSelected
                      ? 'bg-brand-50 text-brand-600 font-semibold'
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
};

export default ComplaintStatusDropdown;
