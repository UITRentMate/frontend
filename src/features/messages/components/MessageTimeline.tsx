import { Fragment, useEffect, useRef } from 'react';
import { Paperclip } from 'lucide-react';

import type { MessageTimelineProps } from '../types';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
});

function safeAttachmentHref(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    if (import.meta.env.DEV && parsed.protocol === 'blob:' && parsed.origin === window.location.origin) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export const MessageTimeline = ({ messages }: MessageTimelineProps) => {
  const timeline = useRef<HTMLDivElement>(null);
  const latestMessageId = messages.at(-1)?.id;
  const today = dateFormat.format(new Date());

  useEffect(() => {
    if (timeline.current) timeline.current.scrollTop = timeline.current.scrollHeight;
  }, [latestMessageId]);

  return (
    <div
      ref={timeline}
      role="log"
      aria-label="Nội dung cuộc trò chuyện"
      tabIndex={0}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 lg:px-6 lg:py-8"
    >
      {messages.length === 0 && (
        <p className="pt-8 text-center text-sm text-text-secondary">Chưa có tin nhắn trong cuộc trò chuyện này.</p>
      )}
      <ol className="flex flex-col gap-3 lg:gap-4">
        {messages.map((message, index) => {
          const sentAt = new Date(message.sentAt);
          const isValidDate = Number.isFinite(sentAt.getTime());
          const date = isValidDate ? dateFormat.format(sentAt) : '';
          const previous = index > 0 ? new Date(messages[index - 1].sentAt) : null;
          const startsDay = date && (!previous || !Number.isFinite(previous.getTime()) || dateFormat.format(previous) !== date);
          const isOutgoing = message.direction === 'outgoing';
          const attachment = message.attachment;
          const href = attachment && safeAttachmentHref(attachment.url);

          return (
            <Fragment key={message.id}>
              {startsDay && (
                <li className="self-center rounded-pill border border-brand-100 bg-surface-card px-3 py-0.5 text-xs text-text-secondary">
                  {date === today ? `Hôm nay, ${date}` : date}
                </li>
              )}
              <li className={`flex max-w-[90%] flex-col gap-1 md:max-w-[74%] ${isOutgoing ? 'items-end self-end' : 'items-start self-start'}`}>
                <span className="sr-only">{isOutgoing ? 'Bạn' : 'Người tham gia'}</span>
                <div className={`min-w-0 max-w-full space-y-1.5 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed lg:text-[15px] ${isOutgoing ? 'rounded-tr-sm border-brand-500 bg-brand-500 text-surface-card' : 'rounded-tl-sm border-brand-100 bg-surface-card text-text-primary'}`}>
                  {message.text && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</p>}
                  {attachment && (
                    <span className="flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Paperclip className="size-4 shrink-0" aria-hidden="true" />
                      {href ? (
                        <a href={href} download={attachment.name} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
                          {attachment.name}
                        </a>
                      ) : attachment.name}
                    </span>
                  )}
                </div>
                {isValidDate && (
                  <time dateTime={message.sentAt} className="px-1 text-xs text-text-muted">
                    {timeFormat.format(sentAt)}
                  </time>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
};
