import { useQuery } from '@tanstack/react-query';

import { notificationKeys } from '@/api/notificationKeys';
import { notificationsApi } from '@/api/notificationsApi';
import { useAuth } from '@/hooks/useAuth';

export function useUnreadNotificationsCount() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: ({ signal }) => notificationsApi.unread(userId, signal),
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: false,
    select: (data) => data.unreadCount,
  });
}
