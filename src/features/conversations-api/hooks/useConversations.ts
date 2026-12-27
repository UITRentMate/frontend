import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types';
import { isValidUuid } from '@/utils/contractValidators';

import { conversationsApi } from '../api/conversationsApi';
import type {
  ConversationListParams,
  MessageHistoryParams,
  OpenConversationRequest,
  SendMessageInput,
} from '../types';
import { conversationKeys } from './conversationKeys';

function shouldRetryConversationQuery(failureCount: number, error: Error): boolean {
  const status = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) return false;
  return failureCount < 1;
}

function useConversationUserScope(): { userId: string; enabled: boolean } {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';
  return { userId, enabled: Boolean(isAuthenticated && userId) };
}

export function useConversationsListApi(params?: ConversationListParams) {
  const { userId, enabled } = useConversationUserScope();
  return useQuery({
    queryKey: conversationKeys.list(userId, params),
    queryFn: ({ signal }) => conversationsApi.listConversations(params, signal),
    enabled,
    retry: shouldRetryConversationQuery,
  });
}

export function useConversationDetailApi(
  conversationId: string,
  params?: MessageHistoryParams,
) {
  const { userId, enabled } = useConversationUserScope();
  return useQuery({
    queryKey: conversationKeys.detail(userId, conversationId, params),
    queryFn: ({ signal }) => conversationsApi.getConversationDetail(conversationId, params, signal),
    enabled: enabled && isValidUuid(conversationId),
    retry: shouldRetryConversationQuery,
  });
}

export function useConversationMessagesApi(
  conversationId: string,
  params?: MessageHistoryParams,
) {
  const { userId, enabled } = useConversationUserScope();
  return useQuery({
    queryKey: conversationKeys.messages(userId, conversationId, params),
    queryFn: ({ signal }) => conversationsApi.listMessages(conversationId, params, signal),
    enabled: enabled && isValidUuid(conversationId),
    retry: shouldRetryConversationQuery,
  });
}

export function useConversationMutations() {
  const queryClient = useQueryClient();
  const { userId } = useConversationUserScope();

  return {
    openConversation: useMutation({
      mutationFn: (payload: OpenConversationRequest) =>
        conversationsApi.openConversation(payload),
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: conversationKeys.listRoot(userId) }),
    }),
    sendMessage: useMutation({
      mutationFn: (vars: { conversationId: string; input: SendMessageInput }) =>
        conversationsApi.sendMessage(vars.conversationId, vars.input),
      onSuccess: (_data, vars) => {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.detailRoot(userId, vars.conversationId),
        });
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
      },
    }),
    markRead: useMutation({
      mutationFn: (conversationId: string) => conversationsApi.markRead(conversationId),
      onSuccess: (_data, conversationId) => {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.detailRoot(userId, conversationId),
        });
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
      },
    }),
    deleteConversation: useMutation({
      mutationFn: (conversationId: string) =>
        conversationsApi.deleteConversation(conversationId),
      onSuccess: (_data, conversationId) => {
        queryClient.removeQueries({
          queryKey: conversationKeys.detailRoot(userId, conversationId),
        });
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
      },
    }),
  };
}
