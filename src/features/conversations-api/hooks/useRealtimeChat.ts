import { useEffect, useRef } from 'react';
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
  /** Set to false when a parent layout already syncs TanStack Query caches. Defaults to true. */
  syncCache?: boolean;
  onMessageNew?: (event: MessageCreatedEvent) => void;
  onMessagesRead?: (event: MessagesReadEvent) => void;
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
    syncCache = true,
    onMessageNew,
    onMessagesRead,
    onConversationUpdated,
    onConversationDeleted,
  } = options;

  const onMessageNewRef = useRef(onMessageNew);
  const onMessagesReadRef = useRef(onMessagesRead);
  const onConversationUpdatedRef = useRef(onConversationUpdated);
  const onConversationDeletedRef = useRef(onConversationDeleted);

  useEffect(() => {
    onMessageNewRef.current = onMessageNew;
    onMessagesReadRef.current = onMessagesRead;
    onConversationUpdatedRef.current = onConversationUpdated;
    onConversationDeletedRef.current = onConversationDeleted;
  }, [onMessageNew, onMessagesRead, onConversationUpdated, onConversationDeleted]);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const offMessageNew = realtimeSocketManager.onMessageNew((event) => {
      if (syncCache) {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.detailRoot(userId, event.conversationId),
        });
      }
      onMessageNewRef.current?.(event);
    });

    const offMessagesRead = realtimeSocketManager.onMessagesRead(
      (event: MessagesReadEvent) => {
        if (syncCache) {
          void queryClient.invalidateQueries({
            queryKey: conversationKeys.listRoot(userId),
          });
          if (event.conversationId === activeConversationId) {
            void queryClient.invalidateQueries({
              queryKey: conversationKeys.detailRoot(userId, event.conversationId),
            });
          }
        }
        onMessagesReadRef.current?.(event);
      },
    );

    const offUpdated = realtimeSocketManager.onConversationUpdated((event) => {
      if (syncCache) {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.listRoot(userId),
        });
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.detailRoot(userId, event.conversationId),
        });
      }
      onConversationUpdatedRef.current?.(event);
    });

    const offDeleted = realtimeSocketManager.onConversationDeleted((event) => {
      if (syncCache) {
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
      }
      onConversationDeletedRef.current?.(event);
    });

    return () => {
      offMessageNew();
      offMessagesRead();
      offUpdated();
      offDeleted();
    };
  }, [isAuthenticated, userId, queryClient, activeConversationId, syncCache]);
}
