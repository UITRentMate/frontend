import { Link } from 'react-router-dom';

import type { AiRoomCard } from '../types';

function formatMonthlyRent(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

export interface AiRoomPreviewCardsProps {
  rooms: AiRoomCard[];
  onNavigate?: () => void;
}

export function AiRoomPreviewCards({ rooms, onNavigate }: AiRoomPreviewCardsProps) {
  if (rooms.length === 0) return null;

  return (
    <div className="mt-2.5 space-y-2">
      {rooms.map((room) => (
        <Link
          key={room.roomId}
          to={`/rooms/${encodeURIComponent(room.roomId)}`}
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-white p-1.5 transition hover:border-brand-300"
        >
          <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-canvas">
            {room.coverImageUrl ? (
              <img
                src={room.coverImageUrl}
                alt={room.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-text-muted">
                {room.roomCode}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 pr-1">
            <p className="truncate text-[11px] text-text-secondary tabular-nums">
              <span className="font-semibold text-text-primary">
                {formatMonthlyRent(room.monthlyRent)}
              </span>{' '}
              / tháng
            </p>
            <p className="truncate text-xs font-semibold text-text-primary">{room.title}</p>
            <p className="truncate text-[11px] text-text-muted">{room.address}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
