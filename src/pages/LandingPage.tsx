import {
  CtaSection,
  FeaturedRoomsSection,
  HeroSection,
  LandlordSection,
  RoommateSection,
  StepsSection,
  TenantSection,
} from '@/features/landing/LandingSections';
import type { FeaturedRoomsState } from '@/features/landing/types';
import { useFeaturedRoomsQuery } from '@/features/rooms/hooks/useDiscoveryRooms';

export default function LandingPage() {
  const { data, isPending, isError, error, refetch } = useFeaturedRoomsQuery();

  const state: FeaturedRoomsState = isPending
    ? { status: 'loading' }
    : isError
      ? { status: 'error', error }
      : { status: 'success', data: data ?? [] };

  const heroRoom = state.status === 'success' ? state.data[0] : undefined;

  return (
    <>
      <HeroSection room={heroRoom} />
      <FeaturedRoomsSection
        state={state}
        onRetry={() => {
          void refetch();
        }}
      />
      <RoommateSection />
      <TenantSection />
      <LandlordSection />
      <StepsSection />
      <CtaSection />
    </>
  );
}
