import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types';
import { tokenStorage } from '@/utils/tokenStorage';

import { incidentDetailApi } from '../api/incidentDetailApi';
import { incidentKeys } from './incidentKeys';
import type { InspectionDecision } from '../types';

export function useIncidentDetail(userId: string, id: string) {
  const { logout } = useAuth();

  const query = useQuery({
    queryKey: incidentKeys.detail(userId, id),
    queryFn: ({ signal }) => incidentDetailApi.getDetail(id, signal),
    enabled: Boolean(userId && id),
    staleTime: 30_000,
    retry: false,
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

export function useInspectIncident(userId: string, id: string) {
  const { logout } = useAuth();
  const client = useQueryClient();
  const detailKey = incidentKeys.detail(userId, id);

  const mutation = useMutation({
    mutationFn: (decision: InspectionDecision) => incidentDetailApi.inspect(id, decision),
    onSuccess: async (ticket) => {
      await client.cancelQueries({ queryKey: detailKey, exact: true });
      void client.invalidateQueries({ queryKey: incidentKeys.user(userId), refetchType: 'none' });
      client.setQueryData(detailKey, ticket);
    },
    onError: () => {
      void client.invalidateQueries({ queryKey: detailKey, exact: true });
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
