import { Link } from 'react-router-dom';

import { SafeImage } from '@/components/ui/SafeImage';
import { formatCompactVndPrice } from '@/features/maps/utils/mapHelpers';
import { formatArea, formatShortAddress, formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import type { DiscoveryRoomCardProps } from '../types';

/** Thẻ phòng tối giản (Homepage /rooms): chỉ ảnh + tên + địa chỉ + giá & diện tích (hoặc box ngang 3 dòng ở chế độ bản đồ). */
export function DiscoveryRoomCard({
  room,
  compact = false,
  onHoverChange,
}: DiscoveryRoomCardProps) {
  const detailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);
  const displayAddress =
    [room.address.street, room.address.ward, room.address.district]
      .filter(Boolean)
      .join(', ') || formatShortAddress(room);

  if (compact) {
    return (
      <article
        onMouseEnter={onHoverChange ? () => onHoverChange(room) : undefined}
        onMouseLeave={onHoverChange ? () => onHoverChange(null) : undefined}
        className="relative flex min-w-0 items-center gap-3.5 rounded-xl border border-zinc-200 bg-white p-2.5 transition hover:border-brand/40 hover:shadow-soft-sm sm:gap-4 sm:p-3"
      >
        <div className="h-[88px] w-[124px] shrink-0 overflow-hidden rounded-lg bg-[#FAFAFA] sm:h-[96px] sm:w-[144px]">
          <SafeImage
            src={room.images[0]}
            alt={room.name}
            className="size-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 pr-1">
          <p className="truncate text-ink">
            <span className="text-[19px] leading-6 font-medium tracking-tight tabular-nums">
              {formatVnd(room.priceVnd)}
            </span>{' '}
            <span className="text-sm font-normal text-muted">/ tháng</span>
          </p>
          <h3 className="min-w-0 text-[15px] leading-5 font-bold tracking-tight text-ink">
            <Link
              to={detailPath}
              className="block truncate hover:text-brand after:absolute after:inset-0 after:content-['']"
            >
              {room.name}
            </Link>
          </h3>
          <p className="truncate text-xs leading-5 text-muted sm:text-[13px]">
            {displayAddress}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseEnter={onHoverChange ? () => onHoverChange(room) : undefined}
      onMouseLeave={onHoverChange ? () => onHoverChange(null) : undefined}
      className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:border-brand/40 hover:shadow-soft-sm"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAFAFA]">
        <SafeImage src={room.images[0]} alt={room.name} className="size-full object-cover" />
      </div>

      <div className="flex grow flex-col p-3.5">
        <h3 className="min-w-0 text-[15px] leading-5 font-bold tracking-tight text-ink">
          <Link
            to={detailPath}
            className="line-clamp-2 hover:text-brand after:absolute after:inset-0 after:content-['']"
          >
            {room.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-[13px] leading-5 text-muted">
          {displayAddress}
        </p>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <span className="text-[15px] font-bold tracking-tight text-brand tabular-nums">
            {formatCompactVndPrice(room.priceVnd)}
          </span>
          <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
            {formatArea(room.areaM2)}
          </span>
        </div>
      </div>
    </article>
  );
}
