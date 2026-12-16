import { Link } from 'react-router-dom';
import { MessageSquare, ShieldCheck } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import type { RoomLandlordSectionProps } from '../types';

export function RoomLandlordSection({ landlord, roomId }: RoomLandlordSectionProps) {
  const initial = landlord.name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || 'C';
  const messagePath = `${ROUTES.MESSAGES}?roomId=${encodeURIComponent(roomId)}`;

  return (
    <section className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-xs">
      <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold text-ink">
        <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
        Thông tin chủ nhà &amp; Quản lý
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-wash/60 p-4">
        <div className="flex items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-base font-bold text-white shadow-xs">
            {initial}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-base font-bold text-ink">{landlord.name}</strong>
              <span className="rounded-md bg-chip px-2 py-0.5 text-[11px] font-semibold text-ink/80">
                {landlord.roleLabel}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {landlord.responseTimeLabel}
            </p>
            <p className="mt-0.5 text-xs text-soft">{landlord.verificationLabel}</p>
          </div>
        </div>

        <Link
          to={messagePath}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-brand transition hover:bg-chip"
        >
          <MessageSquare className="size-3.5" aria-hidden="true" />
          Nhắn tin chủ trọ
        </Link>
      </div>
    </section>
  );
}
