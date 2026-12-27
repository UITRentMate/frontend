import { Link } from 'react-router-dom';
import { ArrowRight, Building2, ChevronRight, MapPin } from 'lucide-react';

import { SafeImage } from '@/components/ui/SafeImage';
import { PropertyMiniMap } from '@/features/maps/components/PropertyMiniMap';
import { ROUTES } from '@/routes/paths';

import type { RoomBuildingSectionProps } from '../types';

export function RoomBuildingSection({ building }: RoomBuildingSectionProps) {
  const districtUrl = `${ROUTES.ROOMS}?district=${encodeURIComponent(building.district)}`;

  return (
    <section className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ink">
          <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
          Thông tin tòa nhà &amp; Khu trọ
        </h2>
        <Link
          to={districtUrl}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          Xem các phòng trong khu <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-5 rounded-xl border border-line bg-wash/50 p-4 sm:grid-cols-[220px_1fr]">
        <div className="relative aspect-[1.4] overflow-hidden rounded-xl bg-tint sm:aspect-auto sm:h-full sm:min-h-[156px]">
          <SafeImage src={building.image} alt={building.name} className="size-full object-cover" />
          <span className="absolute top-2.5 left-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-[10px] font-semibold text-white">
            Ngoại thất tòa nhà
          </span>
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink">{building.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <Building2 className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
              <MapPin className="hidden" aria-hidden="true" />
              {building.address}
            </p>

            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line bg-white px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-soft">Quy mô</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{building.floorsLabel}</dd>
              </div>
              <div className="rounded-xl border border-line bg-white px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-soft">Hiện trạng</dt>
                <dd className="mt-0.5 text-sm font-bold text-[#047857]">
                  {building.availableLabel}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
            <span className="text-soft">{building.safetyNote}</span>
            <Link
              to={districtUrl}
              className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-white px-3 py-1.5 font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Khám phá tòa nhà <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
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
