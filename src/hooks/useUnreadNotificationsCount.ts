import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { inAppNotificationsApi } from '@/features/in-app-notifications/api/inAppNotificationsApi';
import { inAppNotificationKeys } from '@/features/in-app-notifications/hooks/inAppNotificationKeys';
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
    queryKey: inAppNotificationKeys.unreadCount(userId),
    queryFn: ({ signal }) => inAppNotificationsApi.getUnreadCount(signal),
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
