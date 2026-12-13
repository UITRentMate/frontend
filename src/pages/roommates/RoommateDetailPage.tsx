import { useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

import { RoommateDetailFeature } from '@/features/roommates';

export default function RoommateDetailPage() {
  const { user } = useAuth();
  const { candidateId = '' } = useParams<'candidateId'>();
  return <RoommateDetailFeature key={`${user?.id ?? 'anonymous'}:${candidateId}`} candidateId={candidateId} />;
}
