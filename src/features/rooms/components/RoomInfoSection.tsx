import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Share2 } from 'lucide-react';

import { formatAddress, formatArea } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { RoomInfoSectionProps } from '../types';

export function RoomInfoSection({ room }: RoomInfoSectionProps) {
  const { isSaved, toggle } = useSavedRooms();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(room.id);
  const trimmedDistrict = room.address.district.trim();
  const districtUrl = trimmedDistrict
    ? `${ROUTES.ROOMS}?district=${encodeURIComponent(trimmedDistrict)}`
    : ROUTES.ROOMS;
  const isAvailable = room.status === 'available';

  const specs: [string, string][] = [
    ['Diện tích', formatArea(room.areaM2)],
    ['Loại phòng', room.roomType ?? 'Chưa cập nhật'],
    ['Nội thất', room.furnitureLabel ?? 'Chưa cập nhật'],
    ['Số người tối đa', `${room.maxOccupants} người`],
    [
      'Tầng',
      room.floorLabel ??
        (room.floor === undefined || room.floor === null
          ? 'Chưa cập nhật'
          : room.floor === 0
            ? 'Tầng trệt'
            : `Tầng ${room.floor}`),
    ],
  ];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`}
              />
              {isAvailable ? 'Còn trống' : 'Không còn trống'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Mã {room.roomCode}</span>
            {room.isVerifiedOwner && (
              <>
                <span aria-hidden="true">·</span>
                <span>Chủ trọ đã xác minh</span>
              </>
            )}
          </p>

          <h1 className="text-2xl leading-tight font-bold tracking-tight text-ink sm:text-[26px]">
            {room.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 text-ink/85">
              <MapPin className="size-4 shrink-0 text-muted" aria-hidden="true" />
              {formatAddress(room.address)}
            </span>
            {room.nearbyLandmark && (
              <>
                <span aria-hidden="true">·</span>
                <span>{room.nearbyLandmark}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <Link to={districtUrl} className="font-medium text-brand hover:underline">
              {room.propertyName}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Bỏ lưu ${room.name}` : `Lưu ${room.name}`}
            onClick={() => toggle(room)}
            className={`grid size-9 cursor-pointer place-items-center rounded-lg border transition ${
              saved
                ? 'border-brand bg-brand-50 text-brand'
                : 'border-zinc-200 bg-white text-muted hover:border-brand/40 hover:text-brand'
            }`}
          >
            <Bookmark className={`size-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Sao chép liên kết phòng"
            onClick={handleShare}
            className="grid size-9 cursor-pointer place-items-center rounded-lg border border-zinc-200 bg-white text-muted transition hover:border-brand/40 hover:text-brand"
          >
            <Share2 className="size-4" aria-hidden="true" />
          </button>
          {copied && (
            <span role="status" className="text-xs font-medium text-brand">
              Đã sao chép
            </span>
          )}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-4 sm:grid-cols-3 lg:grid-cols-5">
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
