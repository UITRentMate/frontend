import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { complaintDetailApi } from '../api/complaintDetailApi';
import {
  normalizeComplaintDetailId,
  shouldRetryComplaintDetailQuery,
} from '../utils/validation';
import { complaintDetailKeys } from './complaintDetailKeys';
import type { ComplaintDetailRecord } from '../types';

/**
 * Queries detailed information for a specific complaint scoped to the authenticated user.
 */
export function useComplaintDetail(complaintId: string | undefined) {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const cleanComplaintId = normalizeComplaintDetailId(complaintId);
  const hasSession = Boolean(isAuthenticated && user?.id);

  const query = useQuery<ComplaintDetailRecord, ApiError | Error>({
    queryKey: complaintDetailKeys.detail(userId, cleanComplaintId || 'missing'),
    queryFn: () => complaintDetailApi.getComplaintDetail(cleanComplaintId),
    enabled: Boolean(hasSession && cleanComplaintId),
    retry: shouldRetryComplaintDetailQuery,
    staleTime: 30 * 1000,
  });

  const errorStatusCode = query.isError
    ? (query.error as Partial<ApiError> | null)?.statusCode
    : undefined;

  useEffect(() => {
    if (errorStatusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [errorStatusCode, logout]);

  return {
    ...query,
    cleanComplaintId,
    errorStatusCode,
  };
}
