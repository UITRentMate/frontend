import { useParams } from 'react-router-dom';

import { AiMatchExplanationCard } from '@/features/ai-assistant/components/AiMatchExplanationCard';
import { useAuth } from '@/hooks/useAuth';

import { RoommateDetailFeature } from '@/features/roommates';

export default function RoommateDetailPage() {
  const { user } = useAuth();
  const { candidateId = '' } = useParams<'candidateId'>();
  return (
    <div className="space-y-4">
      <RoommateDetailFeature
        key={`${user?.id ?? 'anonymous'}:${candidateId}`}
        candidateId={candidateId}
      />
      <div className="mx-auto max-w-4xl px-4 pb-6">
        <AiMatchExplanationCard candidateProfileId={candidateId} />
      </div>
    </div>
  );
}
