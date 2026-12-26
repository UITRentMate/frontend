import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
  realtimeSocketManager,
  type ConversationDeletedEvent,
  type ConversationUpdatedEvent,
  type MessageCreatedEvent,
  type MessagesReadEvent,
} from '@/features/realtime-socket';
import { useAuth } from '@/hooks/useAuth';

import { conversationKeys } from './conversationKeys';

export interface UseRealtimeChatOptions {
  activeConversationId?: string;
  onMessageNew?: (event: MessageCreatedEvent) => void;
  onConversationUpdated?: (event: ConversationUpdatedEvent) => void;
  onConversationDeleted?: (event: ConversationDeletedEvent) => void;
}

/**
 * Subscribes to Socket.IO chat events and keeps TanStack Query conversation caches in sync.
 */
export function useRealtimeChat(options: UseRealtimeChatOptions = {}): void {
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';

  const {
    activeConversationId,
    onMessageNew,
    onConversationUpdated,
    onConversationDeleted,
  } = options;

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const offMessageNew = realtimeSocketManager.onMessageNew((event) => {
      void queryClient.invalidateQueries({
        queryKey: conversationKeys.listRoot(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: conversationKeys.detailRoot(userId, event.conversationId),
      });
      onMessageNew?.(event);
    });

    const offMessagesRead = realtimeSocketManager.onMessagesRead(
      (event: MessagesReadEvent) => {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
        if (event.conversationId === activeConversationId) {
          void queryClient.invalidateQueries({
            queryKey: conversationKeys.detailRoot(userId, event.conversationId),
          });
        }
      },
    );

    const offUpdated = realtimeSocketManager.onConversationUpdated((event) => {
      void queryClient.invalidateQueries({
        queryKey: conversationKeys.listRoot(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: conversationKeys.detailRoot(userId, event.conversationId),
      });
      onConversationUpdated?.(event);
    });

    const offDeleted = realtimeSocketManager.onConversationDeleted((event) => {
      const removedSelf =
        Boolean(event.removedUserId) &&
        event.removedUserId?.toLowerCase() === userId.toLowerCase();
      if (event.hardDeleted || removedSelf) {
        queryClient.removeQueries({
          queryKey: conversationKeys.detailRoot(userId, event.conversationId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: conversationKeys.listRoot(userId),
      });
      onConversationDeleted?.(event);
    });

    return () => {
      offMessageNew();
      offMessagesRead();
      offUpdated();
      offDeleted();
    };
  }, [
    isAuthenticated,
    userId,
    queryClient,
    activeConversationId,
    onMessageNew,
    onConversationUpdated,
    onConversationDeleted,
  ]);
}
