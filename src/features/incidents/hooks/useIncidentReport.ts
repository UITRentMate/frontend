import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types';
import { tokenStorage } from '@/utils/tokenStorage';

import { incidentReportApi } from '../api/incidentReportApi';
import { incidentKeys } from './incidentKeys';

function shouldRetryIncidentReportQuery(failureCount: number, error: Error): boolean {
  const statusCode = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return failureCount < 1;
}

export function useIncidentReportRooms(userId: string) {
  const { logout } = useAuth();

  const query = useQuery({
    queryKey: incidentKeys.reportRooms(userId),
    queryFn: ({ signal }) => incidentReportApi.getReportRooms(userId, signal),
    enabled: Boolean(userId),
    retry: shouldRetryIncidentReportQuery,
    staleTime: 2 * 60 * 1000,
  });

  useEffect(() => {
    if (!query.isError) return;
    const statusCode = (query.error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [query.isError, query.error, logout]);

  return query;
}

export function useCreateIncidentReport(userId: string) {
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: incidentReportApi.createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: incidentKeys.user(userId) });
    },
  });

  useEffect(() => {
    if (!mutation.isError) return;
    const statusCode = (mutation.error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [mutation.isError, mutation.error, logout]);

  return mutation;
}
