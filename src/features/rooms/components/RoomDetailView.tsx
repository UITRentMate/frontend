import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useToast } from '@/components/ui/ToastProvider';
import { LandlordChatDrawer } from '@/features/messages/components/LandlordChatDrawer';
import { ScheduleTourModal } from '@/features/schedule-tour/components/ScheduleTourModal';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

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
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const lastChatTriggerRef = useRef<HTMLElement | null>(null);
  const lastScheduleTriggerRef = useRef<HTMLElement | null>(null);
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

  const openScheduleTour = () => {
    if (!isAuthenticated || !user) {
      navigate(ROUTES.LOGIN, { state: { from: `/rooms/${room.id}` } });
      return;
    }
    if (user.role !== 'tenant') {
      toast.info('Chỉ tài khoản người thuê mới có thể đặt lịch xem phòng.');
      return;
    }
    if (document.activeElement instanceof HTMLElement) {
      lastScheduleTriggerRef.current = document.activeElement;
    }
    setIsScheduleOpen(true);
  };

  const closeScheduleTour = () => {
    setIsScheduleOpen(false);
    requestAnimationFrame(() => {
      if (lastScheduleTriggerRef.current?.isConnected) {
        lastScheduleTriggerRef.current.focus();
      }
      lastScheduleTriggerRef.current = null;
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
          onOpenScheduleTour={openScheduleTour}
        />
      </div>

      {isScheduleOpen && (
        <ScheduleTourModal
          roomId={room.id}
          roomCode={room.roomCode}
          propertyName={room.propertyName}
          onClose={closeScheduleTour}
        />
      )}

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
