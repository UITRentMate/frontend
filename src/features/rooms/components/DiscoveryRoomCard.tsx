import { Link } from 'react-router-dom';

import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatArea, formatShortAddress, formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import { LISTING_DESCRIPTION } from '../filters';
import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { DiscoveryRoomCardProps } from '../types';
import { RoomStatusBadge } from './RoomStatusBadge';

/** Thẻ phòng (Homepage /rooms). Bấm vào thẻ → trang chi tiết; nút tim → lưu phòng. */
export function DiscoveryRoomCard({ room }: DiscoveryRoomCardProps) {
  const { isSaved, toggle } = useSavedRooms();
  const saved = isSaved(room.id);
  const detailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);

  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line-strong/70 bg-white transition hover:shadow-md">
      <div className="relative aspect-[1.619] overflow-hidden bg-tint">
        <SafeImage src={room.images[0]} alt={room.name} className="size-full object-cover" />
        <span className="pointer-events-none absolute top-3 left-3">
          <RoomStatusBadge status={room.status} />
        </span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} phòng: ${room.name}`}
          onClick={() => toggle(room)}
          className="group absolute top-1.5 right-1.5 z-10 grid size-11 place-items-center rounded-full"
        >
          <span
            className={`grid size-8 place-items-center rounded-full shadow-xs group-hover:bg-white ${
              saved ? 'bg-chip text-brand' : 'bg-white/85'
            }`}
          >
            {saved ? (
              <span aria-hidden="true" className="text-lg leading-none">
                ♥
              </span>
            ) : (
              <Icon file="dc14e.svg" />
            )}
          </span>
        </button>
      </div>

      <div className="flex grow flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <p className="flex flex-wrap items-baseline gap-0.5 tracking-[-.6px]">
            <span className="text-2xl leading-8 font-bold text-brand">
              {formatVnd(room.priceVnd)}
            </span>
            <span className="text-xs text-muted">/tháng</span>
          </p>
          <h3 className="min-w-0 text-lg leading-7 font-semibold">
            <Link
              to={detailPath}
              title={room.name}
              className="block max-w-full truncate hover:text-brand after:absolute after:inset-0 after:content-['']"
            >
              {room.name}
            </Link>
          </h3>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-1">
              <Icon file="69a49.svg" />
              {formatArea(room.areaM2)}
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <Icon file="40ed7.svg" />
              {formatShortAddress(room)}
            </span>
          </p>
          <p className="text-xs text-soft">{LISTING_DESCRIPTION}</p>
        </div>

        <ul className="mt-auto flex flex-wrap gap-2 border-t border-line-strong/40 pt-[13px]">
          {room.roomAmenities.map((a) => (
            <li
              key={a.id}
              className="inline-flex items-center gap-1 rounded-md bg-tint px-2.5 py-1 text-xs font-medium text-brand"
            >
              {a.icon && <Icon file={a.icon} />}
              {a.label}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
