import React from 'react';

import { useAuth } from '@/hooks/useAuth';
import MessagesFeature from '@/features/messages';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  return <MessagesFeature key={user?.id ?? 'anonymous'} />;
};

export default MessagesPage;
