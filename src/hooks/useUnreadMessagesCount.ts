import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { messageKeys } from '@/api/messageKeys';
import { messagesApi } from '@/api/messagesApi';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import type { MessageListResponse } from '@/types/message.types';
import {
  MAX_MESSAGES_PAGE_SIZE,
  computeTotalUnreadCount,
  normalizeNonNegativeInt,
  shouldRetryMessagesQuery,
} from '@/utils/messageValidation';
import { tokenStorage } from '@/utils/tokenStorage';

/**
 * Queries the total unread messages count for the authenticated user without coupling to feature UI.
 */
export function useUnreadMessagesCount() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';

  const query = useQuery<MessageListResponse, Error, number>({
    queryKey: messageKeys.unreadSummary(userId),
    queryFn: () =>
      messagesApi.getMessages({
        page: 1,
        limit: MAX_MESSAGES_PAGE_SIZE,
        category: 'ALL',
      }, userId),
    enabled: Boolean(isAuthenticated && user?.id),
    retry: shouldRetryMessagesQuery,
    staleTime: 30 * 1000,
    select: (data) =>
      normalizeNonNegativeInt(data.totalUnreadCount) ?? computeTotalUnreadCount(data.items),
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
