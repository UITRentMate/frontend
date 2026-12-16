import type { RoomGridProps } from '../types';
import { DiscoveryRoomCard } from './DiscoveryRoomCard';

export function RoomGrid({ rooms }: RoomGridProps) {
  return (
    <div className="listing-grid">
      {rooms.map((r) => (
        <DiscoveryRoomCard key={r.id} room={r} />
      ))}
    </div>
  );
}
