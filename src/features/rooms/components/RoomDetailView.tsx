import { useRef, useState } from 'react';

import { LandlordChatDrawer } from '@/features/messages/components/LandlordChatDrawer';
import { useAuth } from '@/hooks/useAuth';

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
  const { user } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const lastChatTriggerRef = useRef<HTMLElement | null>(null);
  const combinedAmenities = [...room.roomAmenities, ...room.propertyAmenities];

  const openChat = () => {
    if (document.activeElement instanceof HTMLElement) {
      lastChatTriggerRef.current = document.activeElement;
    }
    setIsChatOpen(true);
  };

  const closeChat = () => {
    setIsChatOpen(false);
    requestAnimationFrame(() => {
      if (lastChatTriggerRef.current?.isConnected) {
        lastChatTriggerRef.current.focus();
      }
      lastChatTriggerRef.current = null;
    });
  };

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
            <RoomLandlordSection
              landlord={room.landlordSummary}
              roomId={room.id}
              onOpenChat={openChat}
            />
          )}
        </div>

        <RoomPricingCard
          room={room}
          onOpenChat={room.landlordSummary ? openChat : undefined}
        />
      </div>

      {isChatOpen && room.landlordSummary && (
        <LandlordChatDrawer
          key={`${user?.id ?? 'guest'}-${room.id}`}
          roomId={room.id}
          roomCode={room.roomCode}
          propertyName={room.propertyName}
          landlordId={room.landlordSummary.id}
          landlordName={room.landlordSummary.name}
          onClose={closeChat}
        />
      )}
    </div>
  );
}
