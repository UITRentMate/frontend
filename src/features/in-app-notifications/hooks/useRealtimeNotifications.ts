import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { notificationKeys } from '@/api/notificationKeys';
import {
  getNotificationDestination,
  getNotificationKind,
} from '@/features/notifications/utils/notificationDisplay';
import { realtimeSocketManager } from '@/features/realtime-socket';
import type { NotificationNewEvent } from '@/features/realtime-socket/types';
import { useAuth } from '@/hooks/useAuth';
import type { NotificationItem } from '@/types/notification.types';

import type { RealtimeNotificationToastItem } from '../types';
import { inAppNotificationKeys } from './inAppNotificationKeys';

const TOAST_AUTO_DISMISS_MS = 5_000;

function readPayloadString(
  payload: Record<string, unknown> | null,
  key: string,
): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const value = payload[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

export function useRealtimeNotifications() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  const [toast, setToast] = useState<RealtimeNotificationToastItem | null>(null);
  const dismissTimerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToastRef = useRef<(event: NotificationNewEvent) => void>(() => {});
  showToastRef.current = (event: NotificationNewEvent) => {
    const content = readPayloadString(event.payload, 'content');
    const actionUrl = readPayloadString(event.payload, 'actionUrl');
    const relatedEntityType = readPayloadString(event.payload, 'relatedEntityType');
    const relatedEntityId = readPayloadString(event.payload, 'relatedEntityId');

    const mappedItem: NotificationItem = {
      id: event.id,
      eventType: event.eventType,
      category: event.category as NotificationItem['category'],
      title: event.title,
      content,
      actionUrl,
      relatedEntityType,
      relatedEntityId,
      payload: event.payload,
      isRead: false,
      createdAt: event.createdAt,
    };

    const kind = getNotificationKind(mappedItem);
    const destination = getNotificationDestination(mappedItem, kind) ?? null;

    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
    }
    setToast({
      id: event.id,
      title: event.title,
      content,
      destination,
      eventType: event.eventType,
    });
    dismissTimerRef.current = window.setTimeout(() => {
      dismissTimerRef.current = null;
      setToast(null);
    }, TOAST_AUTO_DISMISS_MS);
  };

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      dismiss();
      return;
    }

    const unsubscribe = realtimeSocketManager.onNotificationNew((event) => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.unread(userId) });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.lists(userId) });
      void queryClient.invalidateQueries({ queryKey: inAppNotificationKeys.user(userId) });
      showToastRef.current(event);
    });

    return () => {
      unsubscribe();
      dismiss();
    };
  }, [isAuthenticated, userId, queryClient, dismiss]);

  return { toast, dismiss };
}
