import { formatAddress, formatArea } from '../../../lib/format';
import type { Room } from '../../../types/room';
import { RoomStatusBadge } from './RoomStatusBadge';

export function RoomInfoSection({ room }: { room: Room }) {
  const rows: [string, string][] = [
    ['Khu trọ', room.propertyName],
    ['Mã phòng', room.floor ? `${room.roomCode} · Tầng ${room.floor}` : room.roomCode],
    ['Diện tích', formatArea(room.areaM2)],
    ['Số người tối đa', `${room.maxOccupants} người`],
  ];
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">{room.name}</h1>
        <RoomStatusBadge status={room.status} />
      </div>
      <p className="mt-2 text-muted">{formatAddress(room.address)}</p>
      <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-white p-3 ring-1 ring-line-strong">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-0.5 font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
