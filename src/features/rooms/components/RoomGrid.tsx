import type { Room } from '../../../types/room';
import { RoomCard } from './RoomCard';

export function RoomGrid({ rooms }: { rooms: Room[] }) {
  return <div className="listing-grid">{rooms.map((r) => <RoomCard key={r.id} room={r} />)}</div>;
}
