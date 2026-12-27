import type { RoomGridProps } from '../types';
import { DiscoveryRoomCard } from './DiscoveryRoomCard';

export function RoomGrid({ rooms, onHoverRoom, compact = false }: RoomGridProps) {
  return (
    <div
      className={
        compact ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2' : 'listing-grid'
      }
    >
      {rooms.map((r) => (
        <DiscoveryRoomCard key={r.id} room={r} onHoverChange={onHoverRoom} />
      ))}
    </div>
  );
}
