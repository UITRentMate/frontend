import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

import type { AmenityListProps } from '../types';

export function AmenityList({ title, items }: AmenityListProps) {
  const [expanded, setExpanded] = useState(false);
  const uniqueItems = items.filter(
    (item, index, arr) => arr.findIndex((other) => other.id === item.id) === index,
  );
  const visibleItems = expanded ? uniqueItems : uniqueItems.slice(0, 9);
  const count = uniqueItems.length;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
        {count > 0 && <span className="text-xs text-muted tabular-nums">{count} tiện ích</span>}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted">Chưa có thông tin tiện ích.</p>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 md:grid-cols-3">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 text-sm text-ink"
              >
                <Check className="size-4 shrink-0 text-muted" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </li>
            ))}
          </ul>

          {uniqueItems.length > 9 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-4 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {expanded ? (
                <>
                  Thu gọn <ChevronUp className="size-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Xem tất cả {count} tiện ích{' '}
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </>
      )}
    </section>
  );
}
