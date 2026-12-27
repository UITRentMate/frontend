import type { RoomGridProps } from '../types';
import { DiscoveryRoomCard } from './DiscoveryRoomCard';

export function RoomGrid({ rooms, onHoverRoom, compact = false }: RoomGridProps) {
  return (
    <div className={compact ? 'flex flex-col gap-3' : 'listing-grid'}>
      {rooms.map((r) => (
        <DiscoveryRoomCard
          key={r.id}
          room={r}
          compact={compact}
          onHoverChange={onHoverRoom}
        />
      ))}
    </div>
  );
}
