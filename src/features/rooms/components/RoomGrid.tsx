import type { Room } from '../../../types/room';
import { DiscoveryRoomCard } from './DiscoveryRoomCard';

export function RoomGrid({ rooms }: { rooms: Room[] }) {
  return <div className="listing-grid">{rooms.map((r) => <DiscoveryRoomCard key={r.id} room={r} />)}</div>;
}
