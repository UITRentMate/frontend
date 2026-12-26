import { useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

import { MessageDetailFeature } from '@/features/messages/components/MessageDetailFeature';

const MessageDetailPage = () => {
  const { id = '' } = useParams();
  const { user } = useAuth();

  return <MessageDetailFeature key={`${user?.id ?? 'anonymous'}:${id}`} id={id} />;
};

export default MessageDetailPage;
