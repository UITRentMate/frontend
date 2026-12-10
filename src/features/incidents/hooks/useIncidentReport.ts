import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { incidentReportApi } from '../api/incidentReportApi';
import { incidentKeys } from './incidentKeys';

export function useIncidentReportRooms(userId: string) {
  return useQuery({
    queryKey: incidentKeys.reportRooms(userId),
    queryFn: ({ signal }) => incidentReportApi.getReportRooms(userId, signal),
    enabled: Boolean(userId),
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateIncidentReport(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: incidentReportApi.createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: incidentKeys.user(userId) });
    },
  });
}
