import type { RoomDetailViewProps } from '../types';
import { AmenityList } from './AmenityList';
import { RoomBuildingSection } from './RoomBuildingSection';
import { RoomConditionsSection } from './RoomConditionsSection';
import { RoomDescriptionSection } from './RoomDescriptionSection';
import { RoomGallery } from './RoomGallery';
import { RoomInfoSection } from './RoomInfoSection';
import { RoomLandlordSection } from './RoomLandlordSection';
import { RoomMonthlyFeesSection } from './RoomMonthlyFeesSection';
import { RoomPricingCard } from './RoomPricingCard';

export function RoomDetailView({ room }: RoomDetailViewProps) {
  const combinedAmenities = [...room.roomAmenities, ...room.propertyAmenities];

  return (
    <div className="space-y-6">
      <RoomGallery
        images={room.images}
        name={room.name}
        totalImagesCount={room.totalImagesCount}
      />

      <RoomInfoSection room={room} />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <RoomDescriptionSection description={room.description} />

          <AmenityList
            title="Tiện ích phòng & khu trọ"
            items={combinedAmenities}
            totalCount={combinedAmenities.length}
          />

          <RoomConditionsSection
            conditions={room.contractConditionCards ?? []}
            fallbackConditions={room.rentalConditions}
            houseRules={room.houseRules}
          />

          <RoomMonthlyFeesSection room={room} />

          {room.buildingSummary && <RoomBuildingSection building={room.buildingSummary} />}

          {room.landlordSummary && (
            <RoomLandlordSection landlord={room.landlordSummary} roomId={room.id} />
          )}
        </div>

        <RoomPricingCard room={room} />
      </div>
    </div>
  );
}
