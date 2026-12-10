import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { incidentDetailApi } from '../api/incidentDetailApi';
import { incidentKeys } from './incidentKeys';
import type { InspectionDecision } from '../types';

export function useIncidentDetail(userId: string, id: string) {
  return useQuery({
    queryKey: incidentKeys.detail(userId, id),
    queryFn: ({ signal }) => incidentDetailApi.getDetail(id, signal),
    enabled: Boolean(userId && id),
    staleTime: 30_000,
    retry: false,
  });
}

export function useInspectIncident(userId: string, id: string) {
  const client = useQueryClient();
  const detailKey = incidentKeys.detail(userId, id);
  return useMutation({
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
}
