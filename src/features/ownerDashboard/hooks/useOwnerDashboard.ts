import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { ownerDashboardApi } from '../api/ownerDashboardApi';
import { ownerDashboardKeys } from './ownerDashboardKeys';

export function useOwnerDashboard(propertyId?: string | null) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';
  const normalizedPropertyId = propertyId?.trim() || null;

  return useQuery({
    queryKey: ownerDashboardKeys.overview(userId, normalizedPropertyId),
    queryFn: ({ signal }) => ownerDashboardApi.getOverview(normalizedPropertyId, signal),
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
