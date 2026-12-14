import type { Room } from '../../../types/room';
import { AmenityList } from './AmenityList';
import { RoomGallery } from './RoomGallery';
import { RoomInfoSection } from './RoomInfoSection';
import { RoomPricingCard } from './RoomPricingCard';
import { TextListSection } from './TextListSection';

export function RoomDetailView({ room }: { room: Room }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-8">
        <RoomGallery images={room.images} name={room.name} />
        <RoomInfoSection room={room} />
        <AmenityList title="Tiện ích phòng" items={room.roomAmenities} />
        <AmenityList title="Tiện ích khu trọ" items={room.propertyAmenities} />
        <section>
          <h2 className="mb-3 text-lg font-semibold">Mô tả</h2>
          <p className="whitespace-pre-line text-ink">{room.description}</p>
        </section>
        <TextListSection title="Điều kiện thuê" items={room.rentalConditions} />
        <TextListSection title="Nội quy" items={room.houseRules.split("\n").map((l) => l.trim()).filter(Boolean)} />
      </div>
      <RoomPricingCard room={room} />
    </div>
  );
}
