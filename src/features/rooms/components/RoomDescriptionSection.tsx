import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

import type { RoomDescriptionSectionProps } from '../types';

export function RoomDescriptionSection({ description }: RoomDescriptionSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const trimmed = description.trim();
  const isLong = trimmed.length > 220 || trimmed.split('\n').length > 3;

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-6">
      <h2 className="mb-3 flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink">
        <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
        Mô tả phòng chi tiết
      </h2>
      <p
        className={`text-sm leading-6 whitespace-pre-line text-ink/90 ${
          isLong && !expanded ? 'line-clamp-3' : ''
        }`}
      >
        {trimmed || 'Chủ trọ chưa cập nhật mô tả chi tiết cho phòng này.'}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          {expanded ? (
            <>
              Thu gọn mô tả <ChevronUp className="size-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Xem thêm mô tả <ChevronDown className="size-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      )}
    </section>
  );
}
