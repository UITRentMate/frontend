import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatArea, formatShortAddress, formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { DiscoveryRoomCardProps } from '../types';
import { RoomStatusBadge } from './RoomStatusBadge';

/** Thẻ phòng (Homepage /rooms). Bấm vào tiêu đề/thẻ → chi tiết; nút Đặt lịch → đặt lịch xem. */
export function DiscoveryRoomCard({
  room,
  compact = false,
  onHoverChange,
}: DiscoveryRoomCardProps) {
  const { isSaved, toggle } = useSavedRooms();
  const saved = isSaved(room.id);
  const detailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);
  const schedulePath = ROUTES.ROOM_SCHEDULE_TOUR.replace(':id', room.id);

  if (compact) {
    const compactAddress =
      [room.address.street, room.address.ward, room.address.district]
        .filter(Boolean)
        .join(', ') || formatShortAddress(room);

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
              title={room.name}
              className="block truncate hover:text-brand after:absolute after:inset-0 after:content-['']"
            >
              {room.name}
            </Link>
          </h3>
          <p title={compactAddress} className="truncate text-xs leading-5 text-muted sm:text-[13px]">
            {compactAddress}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseEnter={onHoverChange ? () => onHoverChange(room) : undefined}
      onMouseLeave={onHoverChange ? () => onHoverChange(null) : undefined}
      className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-brand/40"
    >
      <div className="relative aspect-[1.6] overflow-hidden bg-[#FAFAFA]">
        <SafeImage src={room.images[0]} alt={room.name} className="size-full object-cover" />
        <span className="pointer-events-none absolute top-2.5 left-2.5">
          <RoomStatusBadge status={room.status} />
        </span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} phòng: ${room.name}`}
          onClick={() => toggle(room)}
          className="group absolute top-1.5 right-1.5 z-10 grid size-10 place-items-center rounded-full"
        >
          <span
            className={`grid size-8 place-items-center rounded-full border border-zinc-200/80 transition group-hover:bg-white ${
              saved ? 'bg-chip text-brand' : 'bg-white/90'
            }`}
          >
            {saved ? (
              <span aria-hidden="true" className="text-base leading-none">
                ♥
              </span>
            ) : (
              <Icon file="dc14e.svg" />
            )}
          </span>
        </button>
      </div>

      <div className="flex grow flex-col gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-medium text-soft truncate">{room.propertyName}</p>
          <h3 className="min-w-0 text-[15px] leading-5 font-semibold tracking-tight text-ink">
            <Link
              to={detailPath}
              title={room.name}
              className="line-clamp-2 hover:text-brand after:absolute after:inset-0 after:content-['']"
            >
              {room.name}
            </Link>
          </h3>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-muted">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Icon file="69a49.svg" />
              {formatArea(room.areaM2)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Icon file="40ed7.svg" />
              {formatShortAddress(room)}
            </span>
          </p>
        </div>

        {room.roomAmenities.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {room.roomAmenities.slice(0, 3).map((a) => (
              <li
                key={a.id}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-muted"
              >
                {a.icon && <Icon file={a.icon} />}
                {a.label}
              </li>
            ))}
            {room.roomAmenities.length > 3 && (
              <li className="inline-flex items-center px-1 text-[11px] font-medium text-soft tabular-nums">
                +{room.roomAmenities.length - 3}
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-200 pt-3">
          <p className="flex min-w-0 items-baseline gap-0.5">
            <span className="truncate text-lg leading-6 font-bold tracking-tight text-brand tabular-nums">
              {formatVnd(room.priceVnd)}
            </span>
            <span className="shrink-0 text-[11px] text-muted">/tháng</span>
          </p>
          <Link
            to={schedulePath}
            aria-label={`Đặt lịch xem ${room.name}`}
            className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#14229c]"
          >
            Đặt lịch
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
