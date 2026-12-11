import { useParams } from 'react-router-dom';

import { RoommateDetailFeature } from '@/features/roommates';

export default function RoommateDetailPage() {
  const { candidateId = '' } = useParams<'candidateId'>();
  return <RoommateDetailFeature key={candidateId} candidateId={candidateId} />;
}
