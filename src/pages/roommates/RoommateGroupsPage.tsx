import { useAuth } from '@/hooks/useAuth';

import { RoommateGroupsFeature } from '@/features/roommates';

export default function RoommateGroupsPage() {
  const { user } = useAuth();
  return <RoommateGroupsFeature key={user?.id ?? 'anonymous'} />;
}
