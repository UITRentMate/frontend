import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Paperclip, SendHorizontal, X } from 'lucide-react';

import type { ApiError } from '@/types/api.types';
import { validateImageUploadFile } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import {
  MESSAGE_ALLOWED_IMAGE_ACCEPT,
  MESSAGE_TEXT_MAX_LENGTH,
} from '../constants';
import type { MessageComposerProps } from '../types';

function resolveSendErrorMessage(err: unknown): string {
  const apiMessage =
    err && typeof err === 'object' && 'message' in err
      ? (err as Partial<ApiError>).message
      : undefined;
  return typeof apiMessage === 'string' && apiMessage.trim()
    ? apiMessage.trim()
    : 'Chưa gửi được tin nhắn. Vui lòng thử lại.';
}

export const MessageComposer = ({ isSending, onSend }: MessageComposerProps) => {
  const attachmentInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<File>();
  const [error, setError] = useState('');

  const handleSelectAttachment = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    const validationError = validateImageUploadFile(file, 'Ảnh đính kèm');
    if (validationError) {
      setAttachment(undefined);
      setError(validationError);
      return;
    }
    setError('');
    setAttachment(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (isSending || (!text && !attachment)) return;

    setError('');
    try {
      await onSend({ text, file: attachment });
      setDraft('');
      setAttachment(undefined);
    } catch (err) {
      setError(resolveSendErrorMessage(err));
    }
  };

  return (
    <form
      aria-label="Soạn tin nhắn"
      className="space-y-2 border-t border-brand-100 bg-surface-card px-3 py-3 lg:px-4 lg:py-4"
      onSubmit={handleSubmit}
    >
      {attachment && (
        <div className="inline-flex max-w-full items-center gap-2 rounded-sm bg-brand-50 pl-3 text-xs text-text-primary">
          <span className="truncate">{attachment.name}</span>
          <Button type="button" size="sm" variant="ghost" aria-label="Bỏ tệp đính kèm" disabled={isSending} onClick={() => setAttachment(undefined)}>
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      )}
      {error && <p id="message-composer-error" role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex items-center gap-2">
        <input
          ref={attachmentInput}
          type="file"
          accept={MESSAGE_ALLOWED_IMAGE_ACCEPT}
          hidden
          onChange={handleSelectAttachment}
        />
        <Button
          type="button"
          variant="ghost"
          aria-label="Đính kèm ảnh (JPEG, PNG hoặc WebP tối đa 5 MB)"
          disabled={isSending}
          onClick={() => attachmentInput.current?.click()}
        >
          <Paperclip className="size-4" aria-hidden="true" />
        </Button>
        <Input
          aria-label="Nhập tin nhắn"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'message-composer-error' : undefined}
          placeholder="Nhập tin nhắn..."
          className="bg-canvas! placeholder:text-text-muted!"
          value={draft}
          maxLength={MESSAGE_TEXT_MAX_LENGTH}
          readOnly={isSending}
          onChange={(event) => {
            setDraft(event.currentTarget.value);
            setError('');
          }}
        />
        <Button type="submit" className="shrink-0 gap-2" isLoading={isSending} disabled={!draft.trim() && !attachment}>
          Gửi <SendHorizontal className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
};
