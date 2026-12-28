import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';

import { SafeImage } from '@/components/ui/SafeImage';
import { PropertyMiniMap } from '@/features/maps/components/PropertyMiniMap';
import { ROUTES } from '@/routes/paths';

import type { RoomBuildingSectionProps } from '../types';

export function RoomBuildingSection({ building }: RoomBuildingSectionProps) {
  const trimmedDistrict = building.district.trim();
  const districtUrl = trimmedDistrict
    ? `${ROUTES.ROOMS}?district=${encodeURIComponent(trimmedDistrict)}`
    : ROUTES.ROOMS;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-ink">
          Thông tin khu trọ
        </h2>
        <Link
          to={districtUrl}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          Xem phòng trong khu <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#FAFAFA] sm:aspect-auto sm:h-full sm:min-h-[140px]">
          <SafeImage src={building.image} alt={building.name} className="size-full object-cover" />
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink">{building.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <MapPin className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
              {building.address}
            </p>

            <dl className="mt-3 divide-y divide-zinc-200 border-t border-zinc-200 text-xs">
              <div className="flex items-center justify-between gap-2 py-2">
                <dt className="text-muted">Quy mô</dt>
                <dd className="font-semibold text-ink">{building.floorsLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2">
                <dt className="text-muted">Hiện trạng</dt>
                <dd className="font-semibold text-ink tabular-nums">{building.availableLabel}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <PropertyMiniMap
        propertyName={building.name}
        address={building.address}
        latitude={building.latitude}
        longitude={building.longitude}
      />
    </section>
  );
}
