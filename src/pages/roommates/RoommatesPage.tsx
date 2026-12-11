import React from 'react';

import { useAuth } from '@/hooks/useAuth';

import RoommatesFeature from '@/features/roommates';

/**
 * Protected route page for finding compatible roommates, keyed by the signed-in user ID.
 */
export const RoommatesPage: React.FC = () => {
  const { user } = useAuth();
  return <RoommatesFeature key={user?.id ?? 'anonymous'} />;
};

export default RoommatesPage;
