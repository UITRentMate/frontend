import { SafeImage } from '@/components/ui/SafeImage';
import { formatCompactVndPrice } from '@/features/maps/utils/mapHelpers';

import type { BuildingCardProps } from '../types';

function formatBuildingPriceRange(minRent?: number, maxRent?: number): string {
  if (!minRent || !Number.isFinite(minRent) || minRent <= 0) return 'Liên hệ';
  if (!maxRent || !Number.isFinite(maxRent) || maxRent <= minRent) {
    return formatCompactVndPrice(minRent);
  }
  const minText = formatCompactVndPrice(minRent).replace(/tr$/, '');
  const maxText = formatCompactVndPrice(maxRent);
  if (minText.endsWith('k') || !maxText.endsWith('tr')) {
    return `${formatCompactVndPrice(minRent)}–${maxText}`;
  }
  return `${minText}–${maxText}`;
}

export function BuildingCard({ building, onOpen }: BuildingCardProps) {
  const priceLabel = formatBuildingPriceRange(building.minRent, building.maxRent);

  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:border-brand/40 hover:shadow-soft-sm">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAFAFA]">
        <SafeImage src={building.image} alt={building.name} className="size-full object-cover" />
      </div>
      <div className="flex grow flex-col p-3.5">
        <h3 className="min-w-0 text-[15px] leading-5 font-bold tracking-tight text-ink">
          <button
            type="button"
            onClick={onOpen}
            className="line-clamp-2 cursor-pointer text-left hover:text-brand after:absolute after:inset-0 after:content-['']"
          >
            {building.name}
          </button>
        </h3>
        <p className="mt-1 truncate text-[13px] leading-5 text-muted">
          {building.address}
        </p>
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <span className="text-[15px] font-bold tracking-tight text-brand tabular-nums">
            {priceLabel}
          </span>
          <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
            Còn {building.availableRooms} phòng
          </span>
        </div>
      </div>
    </article>
  );
}
