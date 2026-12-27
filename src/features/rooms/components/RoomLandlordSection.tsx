import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import type { RoomLandlordSectionProps } from '../types';

export function RoomLandlordSection({
  landlord,
  roomId,
  onOpenChat,
}: RoomLandlordSectionProps) {
  const initial = landlord.name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || 'C';
  const messagePath = `${ROUTES.MESSAGES}?roomId=${encodeURIComponent(roomId)}`;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-bold tracking-tight text-ink">
        Thông tin chủ nhà
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-base font-bold text-white">
            {initial}
          </span>
          <div>
            <strong className="block text-base font-bold text-ink">{landlord.name}</strong>
            <p className="mt-0.5 text-xs text-muted">
              {landlord.roleLabel} · {landlord.verificationLabel}
            </p>
          </div>
        </div>

        {onOpenChat ? (
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <MessageSquare className="size-3.5" aria-hidden="true" />
            Nhắn tin chủ trọ
          </button>
        ) : (
          <Link
            to={messagePath}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <MessageSquare className="size-3.5" aria-hidden="true" />
            Nhắn tin chủ trọ
          </Link>
        )}
      </div>
    </section>
  );
}
