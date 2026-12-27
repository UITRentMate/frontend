import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

import { Icon } from '@/components/ui/Icon';

import type { AmenityListProps } from '../types';

export function AmenityList({ title, items, totalCount }: AmenityListProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded ? items : items.slice(0, 6);
  const count = totalCount ?? items.length;

  return (
    <section className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ink">
          <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
          {title}
        </h2>
        <span className="text-xs font-semibold text-soft">{count} tiện ích tiêu chuẩn</span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted">Chưa có thông tin tiện ích.</p>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-wash/75 px-3.5 py-2.5 text-sm font-medium text-ink"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white text-brand shadow-2xs">
                  {item.icon ? (
                    <Icon file={item.icon} className="size-3.5" />
                  ) : (
                    <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
                  )}
                </span>
                <span className="truncate">{item.label}</span>
              </li>
            ))}
          </ul>

          {items.length > 6 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {expanded ? (
                <>
                  Thu gọn tiện ích <ChevronUp className="size-3.5" aria-hidden="true" />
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
