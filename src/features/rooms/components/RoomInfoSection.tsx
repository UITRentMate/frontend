import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, MapPin, Share2, ShieldCheck } from 'lucide-react';

import { formatAddress, formatArea } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { RoomInfoSectionProps } from '../types';
import { RoomStatusBadge } from './RoomStatusBadge';

export function RoomInfoSection({ room }: RoomInfoSectionProps) {
  const { isSaved, toggle } = useSavedRooms();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(room.id);
  const districtUrl = `${ROUTES.ROOMS}?district=${encodeURIComponent(room.address.district)}`;

  const specs: [string, string][] = [
    ['DIỆN TÍCH', formatArea(room.areaM2)],
    ['LOẠI PHÒNG', room.roomType ?? 'Chưa cập nhật'],
    ['NỘI THẤT', room.furnitureLabel ?? 'Chưa cập nhật'],
    ['SỐ NGƯỜI TỐI ĐA', `Tối đa ${room.maxOccupants} người`],
    [
      'TẦNG & THANG BỘ/MÁY',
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
    <section className="rounded-2xl border border-line-strong/70 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <RoomStatusBadge status={room.status} />
            <span className="rounded-full border border-line-strong bg-wash px-3 py-1 text-xs font-semibold text-muted">
              Mã phòng: {room.roomCode}
            </span>
            {room.isVerifiedOwner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-chip px-3 py-1 text-xs font-semibold text-brand">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Xác thực chính chủ RentMate
              </span>
            )}
          </div>

          <h1 className="text-2xl leading-tight font-bold tracking-[-0.5px] text-ink sm:text-[28px]">
            {room.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink/85">
              <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
              {formatAddress(room.address)}
            </span>
            {room.nearbyLandmark && (
              <>
                <span aria-hidden="true">•</span>
                <span>{room.nearbyLandmark}</span>
              </>
            )}
            <span aria-hidden="true">•</span>
            <Link
              to={districtUrl}
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              Thuộc: {room.propertyName}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Bỏ lưu ${room.name}` : `Lưu ${room.name}`}
            onClick={() => toggle(room)}
            className={`grid size-10 place-items-center rounded-xl border transition ${
              saved
                ? 'border-brand bg-chip text-brand'
                : 'border-line-strong bg-white text-muted hover:border-brand hover:text-brand'
            }`}
          >
            <Bookmark className={`size-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Sao chép liên kết phòng"
            onClick={handleShare}
            className="grid size-10 place-items-center rounded-xl border border-line-strong bg-white text-muted transition hover:border-brand hover:text-brand"
          >
            <Share2 className="size-4" aria-hidden="true" />
          </button>
          {copied && (
            <span role="status" className="text-xs font-semibold text-brand">
              Đã sao chép
            </span>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3 lg:grid-cols-5">
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] font-bold tracking-[0.5px] text-soft uppercase">{label}</dt>
            <dd className="mt-1 text-sm font-bold text-ink sm:text-[15px]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
