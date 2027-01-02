import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

import type { SelectDropdownProps } from '@/types';

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  id,
  ariaLabel,
  value,
  options,
  placeholder = 'Chọn...',
  disabled = false,
  className = '',
  menuClassName = '',
  onChange,
}) => {
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const wasOpenRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const selectedIndex = useMemo(
    () => options.findIndex((option) => option.value === value),
    [options, value],
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;
  const activeOptionId =
    isOpen && highlightedIndex >= 0 && options[highlightedIndex]
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (justOpened) {
      setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return;
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, highlightedIndex]);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'Tab' && isOpen) {
      setIsOpen(false);
      return;
    }
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      if (options.length === 0) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setHighlightedIndex((prev) => {
        const base = prev < 0 ? (selectedIndex >= 0 ? selectedIndex : 0) : prev;
        return (base + delta + options.length) % options.length;
      });
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isOpen && highlightedIndex >= 0 && options[highlightedIndex]) {
        handleSelect(options[highlightedIndex].value);
      } else {
        setIsOpen((prev) => !prev);
      }
      return;
    }
    if (event.key === 'Home' && isOpen && options.length > 0) {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }
    if (event.key === 'End' && isOpen && options.length > 0) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-sm border bg-white
          px-3 text-left text-xs font-medium text-text-primary transition outline-none
          disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60
          ${
            isOpen
              ? 'border-brand-500 ring-3 ring-brand-500/15'
              : 'border-border-subtle hover:border-brand-300 hover:bg-canvas/40'
          }`}
      >
        <span className={`truncate ${selectedOption ? 'text-text-primary' : 'text-text-muted'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-text-muted transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-brand-500' : ''
          }`}
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className={`absolute left-0 z-40 mt-1.5 max-h-60 min-w-full overflow-y-auto rounded-[12px] border
            border-border-subtle bg-white p-1.5 shadow-soft-md ${menuClassName}`}
        >
          {options.length === 0 ? (
            <li className="px-3 py-2 text-xs text-text-muted">Không có lựa chọn</li>
          ) : (
            options.map((option, index) => {
              const isSelected = option.value === value;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelect(option.value)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 text-xs transition ${
                    isSelected
                      ? 'bg-brand-50 font-semibold text-brand-600'
                      : isHighlighted
                        ? 'bg-canvas text-text-primary'
                        : 'text-text-secondary hover:bg-canvas'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check className="size-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};

export default SelectDropdown;
