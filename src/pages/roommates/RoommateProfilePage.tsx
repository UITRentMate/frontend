import { useAuth } from '@/hooks/useAuth';

import { RoommateProfileFeature } from '@/features/roommates';

export default function RoommateProfilePage() {
  const { user } = useAuth();
  return <RoommateProfileFeature key={user?.id ?? 'anonymous'} />;
}
