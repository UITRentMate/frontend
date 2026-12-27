import React from 'react';
import { Bell, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';

export const RealtimeNotificationHost: React.FC = () => {
  const { toast, dismiss } = useRealtimeNotifications();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-4 z-[75] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-brand-200 bg-white p-4 shadow-lg sm:left-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"
        >
          <Bell className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-bold text-text-primary leading-snug">{toast.title}</p>
          {toast.content && (
            <p className="text-[11px] text-text-secondary line-clamp-2">{toast.content}</p>
          )}
          {toast.destination && (
            <Link
              to={toast.destination}
              onClick={dismiss}
              className="inline-block text-[11px] font-semibold text-brand-600 hover:underline pt-0.5"
            >
              Xem chi tiết →
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Đóng thông báo"
          className="rounded-md p-1 text-text-muted hover:bg-canvas hover:text-text-primary cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
