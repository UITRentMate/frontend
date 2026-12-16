import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

import ComplaintDetailFeature from '@/features/complaint-detail';

/**
 * Route page wrapper for `/complaints/:id` and `/complaint-detail` resolving params and user-scoping key.
 */
export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const complaintId = id || searchParams.get('id') || undefined;

  return (
    <ComplaintDetailFeature
      key={`${user?.id ?? 'anonymous'}:${complaintId ?? ''}`}
      complaintId={complaintId}
    />
  );
};

export default ComplaintDetailPage;
