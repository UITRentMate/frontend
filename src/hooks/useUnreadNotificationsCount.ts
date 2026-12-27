import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { notificationKeys } from '@/api/notificationKeys';
import { notificationsApi } from '@/api/notificationsApi';
import { useAuth } from '@/hooks/useAuth';
import { getErrorStatusCode, shouldRetryNotificationsQuery } from '@/utils/notificationValidation';
import { tokenStorage } from '@/utils/tokenStorage';

/**
 * Fetches the authenticated user's unread notifications count for header badges.
 */
export function useUnreadNotificationsCount() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id ?? '';

  const query = useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: ({ signal }) => notificationsApi.unread(userId, signal),
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: shouldRetryNotificationsQuery,
    select: (data) => data.unreadCount,
  });

  useEffect(() => {
    if (!query.isError) return;
    if (getErrorStatusCode(query.error) === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [query.isError, query.error, logout]);

  return query;
}
