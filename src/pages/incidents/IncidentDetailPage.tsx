import { useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

import { IncidentDetailFeature } from '@/features/incidents/components/IncidentDetailFeature';

const IncidentDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  return (
    <IncidentDetailFeature
      key={`${user?.id ?? 'anonymous'}:${id ?? ''}`}
      incidentId={id ?? ''}
    />
  );
};

export default IncidentDetailPage;
