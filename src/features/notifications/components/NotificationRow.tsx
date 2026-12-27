import { ArrowRight, Bell, FileText, MessageSquare, ReceiptText, Shield, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

import { NOTIFICATION_STYLES } from '../constants';
import { formatNotificationDate, getNotificationContext, getNotificationDestination, getNotificationKind } from '../utils/notificationDisplay';
import type { NotificationRowProps } from '../types';

const icons = {
  message: MessageSquare,
  complaint: Shield,
  invoice: ReceiptText,
  incident: Wrench,
  contract: FileText,
  system: Bell,
};

const actionClass = 'inline-flex min-h-7 items-center gap-1 rounded-xs text-xs font-bold text-brand-600 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 aria-disabled:opacity-50';

export const NotificationRow = ({ item, isBusy, onRead }: NotificationRowProps) => {
  const kind = getNotificationKind(item);
  const meta = NOTIFICATION_STYLES[kind];
  const Icon = icons[kind];
  const context = getNotificationContext(item);
  const destination = getNotificationDestination(item, kind);

  return (
    <li className={`grid min-h-28 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 border-l-4 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 sm:p-5 ${item.isRead
      ? 'border-l-transparent bg-surface-card'
      : meta.unread}`}>
      <span className={`row-span-2 grid size-9 shrink-0 place-items-center rounded-sm sm:size-10 ${meta.chip}`}>
        <Icon className="size-4 sm:size-[18px]" aria-hidden="true" />
      </span>

      <div className="min-w-0 space-y-1 sm:row-span-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className={`rounded-xs px-2 py-0.5 font-semibold ${meta.chip}`}>{meta.label}</span>
          {context && <span className="wrap-break-word text-text-muted">{context}</span>}
          {!item.isRead && <span aria-hidden="true" className="size-2 rounded-pill bg-danger" />}
        </div>
        <h2 className="wrap-break-word text-sm font-bold leading-snug sm:text-base">{item.title}</h2>
        {item.content && <p className="max-w-xl whitespace-pre-wrap wrap-break-word text-xs leading-relaxed text-text-secondary sm:text-sm">{item.content}</p>}

        {destination ? (
          <Link
            to={destination}
            className={actionClass}
            aria-disabled={!item.isRead && isBusy ? true : undefined}
            onClick={(event) => {
              if (item.isRead || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              if (!isBusy) onRead(item, destination);
            }}
          >
            {meta.action} <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : !item.isRead && (
          <button type="button" className={`${actionClass} cursor-pointer disabled:opacity-50`} disabled={isBusy} onClick={() => onRead(item)}>
            Đánh dấu đã đọc
          </button>
        )}
      </div>

      <div className="col-start-2 flex flex-wrap gap-x-2 text-xs text-text-muted sm:col-start-3 sm:flex-col sm:items-end sm:gap-1 sm:text-right">
        <time dateTime={item.createdAt}>{formatNotificationDate(item.createdAt)}</time>
        <span className={item.isRead ? '' : 'font-semibold text-brand-600'}>{item.isRead ? 'Đã đọc' : 'Chưa đọc'}</span>
      </div>
    </li>
  );
};
