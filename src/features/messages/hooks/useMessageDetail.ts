import { useEffect } from 'react';
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { messageKeys } from '@/api/messageKeys';
import { messagesApi } from '@/api/messagesApi';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { shouldRetryMessagesQuery } from '@/utils/messageValidation';
import { tokenStorage } from '@/utils/tokenStorage';

import type { MessageConversationDetail, SendConversationMessageInput } from '../types';

export function useMessageDetail(id: string) {
  const { user, isAuthenticated, logout } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id ?? 'anonymous';
  const queryKey = messageKeys.detail(userId, id);
  const mutationKey = messageKeys.send(userId, id);
  const isSending = useIsMutating({ mutationKey, exact: true }) > 0;

  const detail = useQuery({
    queryKey,
    queryFn: () => messagesApi.getMessageDetail(id, userId),
    enabled: Boolean(isAuthenticated && user?.id && id),
    retry: shouldRetryMessagesQuery,
  });

  const send = useMutation({
    mutationKey,
    mutationFn: ({ conversationId, payload }: SendConversationMessageInput) =>
      messagesApi.sendMessage(conversationId, payload, userId),
    onSuccess: async (message, { conversationId }) => {
      const targetKey = messageKeys.detail(userId, conversationId);
      await queryClient.cancelQueries({ queryKey: targetKey, exact: true });
      queryClient.setQueryData<MessageConversationDetail>(targetKey, (current) => {
        if (!current || current.messages.some(({ id }) => id === message.id)) return current;
        return { ...current, messages: [...current.messages, message] };
      });
      void queryClient.invalidateQueries({ queryKey: messageKeys.lists(userId) });
      void queryClient.invalidateQueries({ queryKey: messageKeys.unreadSummary(userId) });
      void queryClient.invalidateQueries({ queryKey: messageKeys.searchSummaries(userId) });
    },
  });

  const isUnauthorized = [detail.error, send.error].some(
    (error) => (error as Partial<ApiError> | null)?.statusCode === 401
  );

  useEffect(() => {
    if (isUnauthorized && !tokenStorage.getAccessToken()) logout();
  }, [isUnauthorized, logout]);

  return { detail, send, isSending };
}
