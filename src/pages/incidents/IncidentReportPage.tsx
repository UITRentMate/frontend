import { useAuth } from '@/hooks/useAuth';

import { IncidentReportFeature } from '@/features/incidents/components/IncidentReportFeature';

const IncidentReportPage = () => {
  const { user } = useAuth();
  return <IncidentReportFeature key={user?.id ?? 'anonymous'} />;
};

export default IncidentReportPage;
