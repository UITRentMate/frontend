import { Bell } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { useUnreadNotificationsCount } from '@/hooks/useUnreadNotificationsCount';
import { ROUTES } from '@/routes/paths';
import { formatUnreadBadge } from '@/utils/messageValidation';

/**
 * Compact header bell linking to the notifications center with an unread count badge.
 */
export const NotificationBell = () => {
  const { data: count = 0 } = useUnreadNotificationsCount();
  const badge = formatUnreadBadge(count);
  const label = badge ? `Thông báo (${count} chưa đọc)` : 'Thông báo';

  return (
    <NavLink
      to={ROUTES.NOTIFICATIONS}
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        `relative inline-flex size-10 shrink-0 items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${isActive
          ? 'border-brand-200 bg-brand-50 text-brand-600'
          : 'border-border-subtle bg-surface-card text-text-primary hover:bg-canvas hover:text-brand-500'}`
      }
    >
      <Bell className="size-4" aria-hidden="true" />
      {badge && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-danger px-1 text-[10px] font-semibold leading-none tabular-nums text-white ring-2 ring-surface-card"
        >
          {badge}
        </span>
      )}
    </NavLink>
  );
};
