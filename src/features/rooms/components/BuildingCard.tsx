import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';

import type { BuildingCardProps } from '../types';

export function BuildingCard({ building, onOpen }: BuildingCardProps) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line-strong/70 bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[1.619] overflow-hidden bg-tint">
        <SafeImage src={building.image} alt={building.name} className="size-full object-cover" />
        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-line-strong/60 bg-white/95 px-[13px] py-[5px] text-xs font-bold text-brand shadow-sm">
          <span className="size-2 rounded-full bg-[#10b981]" />
          {building.availableRooms} phòng còn trống
        </span>
      </div>
      <div className="flex min-h-[202px] grow flex-col p-6 pb-3">
        <h3 className="text-xl leading-7 font-bold">{building.name}</h3>
        <p className="mt-2 flex items-start gap-2 text-sm leading-[22.75px] text-muted">
          <Icon file="3f1e7.svg" className="mt-0.5" />
          {building.address}
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-auto inline-flex min-h-11 items-center justify-start gap-1.5 border-t border-line-strong/40 text-left text-sm font-semibold text-brand hover:underline"
        >
          Xem các phòng thuộc khu này <Icon file="3f9e9.svg" />
        </button>
      </div>
    </article>
  );
}
