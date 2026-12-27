import { useQuery } from '@tanstack/react-query';

import { conversationsApi } from '@/features/conversations-api/api/conversationsApi';
import { conversationKeys } from '@/features/conversations-api/hooks/conversationKeys';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';

/**
 * Queries the total unread messages count across ALL non-deleted conversations
 * directly from backend SQL aggregation (page=1, limit=1).
 */
export function useUnreadMessagesCount() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: conversationKeys.list(userId, { page: 1, limit: 1 }),
    queryFn: async ({ signal }) => {
      const data = await conversationsApi.listConversations({ page: 1, limit: 1 }, signal);
      return data.totalUnreadCount;
    },
    enabled: Boolean(isAuthenticated && userId),
    retry: (failureCount, error) => {
      const status = (error as Partial<ApiError> | null)?.statusCode;
      if (typeof status === 'number' && status >= 400 && status < 500) return false;
      return failureCount < 1;
    },
    staleTime: 30_000,
  });
}
