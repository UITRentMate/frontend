import { CtaSection, FeaturedRoomsSection, HeroSection, LandlordSection, RoommateSection, StepsSection, TenantSection } from '../features/landing/LandingSections';
import { getFeaturedRooms } from '../features/rooms/api/roomsApi';
import { useAsync } from '../hooks/useAsync';

export default function LandingPage() {
  const featured = useAsync(getFeaturedRooms, []);
  const hero = featured.state.status === 'success' ? featured.state.data[0] : undefined;
  return (
    <>
      <HeroSection room={hero} />
      <FeaturedRoomsSection state={featured.state} onRetry={featured.retry} />
      <RoommateSection />
      <TenantSection />
      <LandlordSection />
      <StepsSection />
      <CtaSection />
    </>
  );
}
