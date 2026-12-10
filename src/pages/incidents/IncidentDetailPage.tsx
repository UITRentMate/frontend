import { useParams } from 'react-router-dom';

import { IncidentDetailFeature } from '@/features/incidents/components/IncidentDetailFeature';

const IncidentDetailPage = () => {
  const { id } = useParams();
  return <IncidentDetailFeature incidentId={id ?? ''} />;
};

export default IncidentDetailPage;
