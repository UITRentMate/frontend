import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Send } from 'lucide-react';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import { ROOMMATE_GROUP_MESSAGE_LIMIT } from '../groupConstants';
import type { RoommateGroupDiscussionProps } from '../types';

const messageTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

function formatMessageTime(value: string): string {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? messageTime.format(date) : 'Vừa xong';
}

export function RoommateGroupDiscussion({ group, userId, isPending, error, onClose, onSend, onClearError }: RoommateGroupDiscussionProps) {
  const [draft, setDraft] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messages = messagesRef.current;
    if (messages) messages.scrollTop = messages.scrollHeight;
  }, [group.messages.length]);

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (isPending || !text) return;
    onSend(text, () => setDraft(''));
  }

  return (
    <Modal isOpen onClose={onClose} title="Trao đổi trong nhóm" description={group.name} size="lg">
      <div ref={messagesRef} role="log" aria-label="Tin nhắn trong nhóm" className="max-h-72 space-y-3 overflow-y-auto rounded-sm bg-canvas p-3">
        {!group.messages.length && <p className="py-4 text-center text-sm text-text-muted">Chưa có tin nhắn.</p>}
        {group.messages.map((message) => {
          const author = group.members.find(({ id }) => id === message.authorId);
          const byCurrentUser = message.authorId === userId;
          return (
            <article key={message.id} className={`max-w-[90%] rounded-sm px-3 py-2 ${byCurrentUser ? 'ml-auto bg-brand-50' : 'bg-surface-card'}`}>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-text-muted">
                <span className="font-bold text-text-primary">{byCurrentUser ? 'Bạn' : author?.name ?? 'Thành viên'}</span>
                <time dateTime={message.sentAt}>{formatMessageTime(message.sentAt)}</time>
              </div>
              <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-sm text-text-secondary">{message.text}</p>
            </article>
          );
        })}
      </div>
      <form onSubmit={handleSend} className="mt-4 space-y-2">
        <label htmlFor="roommate-group-message" className="text-sm font-semibold">Tin nhắn</label>
        <textarea id="roommate-group-message" rows={2} maxLength={ROOMMATE_GROUP_MESSAGE_LIMIT}
          className="w-full resize-y rounded-sm border border-border-subtle px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          placeholder="Ví dụ đề xuất thời gian đi xem phòng" value={draft} disabled={isPending}
          onChange={(event) => {
            setDraft(event.target.value);
            onClearError?.();
          }} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end">
          <Button type="submit" disabled={!draft.trim()} isLoading={isPending} className="min-h-10 gap-2">
            {!isPending && <Send aria-hidden="true" className="size-4" />}
            Gửi tin nhắn
          </Button>
        </div>
      </form>
    </Modal>
  );
}
