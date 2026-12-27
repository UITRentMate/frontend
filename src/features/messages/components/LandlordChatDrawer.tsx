import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, Lock, LogIn, MessageSquare, Send, X } from 'lucide-react';

import { dispatchLandlordChatVisibility } from '@/features/ai-assistant/utils/uiHelpers';
import {
  useConversationDetailApi,
  useConversationMutations,
} from '@/features/conversations-api/hooks/useConversations';
import { useRealtimeChat } from '@/features/conversations-api/hooks/useRealtimeChat';
import {
  formatChatTime,
  getSafeImageUrl,
  mergeAndSortConversationMessages,
} from '@/features/conversations-api/utils/chatFormatters';
import { CHAT_MESSAGE_MAX_LENGTH } from '@/features/conversations-api/utils/validation';
import { realtimeSocketManager } from '@/features/realtime-socket';
import type { LandlordChatDrawerProps } from '@/features/rooms/types';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

const QUICK_PROMPTS = [
  'Phòng này còn trống không ạ?',
  'Em muốn hẹn lịch xem phòng',
  'Chi phí điện nước tính thế nào ạ?',
] as const;

export function LandlordChatDrawer({
  roomId,
  roomCode,
  propertyName,
  landlordId,
  landlordName,
  onClose,
}: LandlordChatDrawerProps) {
  const { isAuthenticated, user } = useAuth();
  const isOwner = Boolean(
    user?.id && user.id.toLowerCase() === landlordId.toLowerCase(),
  );
  const canChat = Boolean(isAuthenticated && user && !isOwner);

  const [conversationId, setConversationId] = useState<string>('');
  const [openError, setOpenError] = useState<string | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const activeConvRef = useRef<string>('');
  const isSendingRef = useRef(false);

  const { openConversation, sendMessage, markRead } = useConversationMutations();
  const openRef = useRef(openConversation.mutateAsync);
  const markReadRef = useRef(markRead.mutateAsync);
  useEffect(() => {
    openRef.current = openConversation.mutateAsync;
    markReadRef.current = markRead.mutateAsync;
  }, [openConversation.mutateAsync, markRead.mutateAsync]);

  useEffect(() => {
    activeConvRef.current = conversationId;
  }, [conversationId]);

  const detailQuery = useConversationDetailApi(conversationId);
  const isLocked = Boolean(detailQuery.data?.isLocked);
  const canSend = Boolean(
    detailQuery.data && detailQuery.data.canSend && !detailQuery.data.isLocked,
  );

  useEffect(() => {
    dispatchLandlordChatVisibility(true);
    return () => {
      dispatchLandlordChatVisibility(false);
    };
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    if (!canChat) {
      closeButtonRef.current?.focus();
    }
  }, [canChat]);

  useEffect(() => {
    if (!canChat || !roomId) {
      setConversationId('');
      setOpenError(null);
      setIsOpening(false);
      setDraft('');
      setSendError(null);
      return;
    }
    let cancelled = false;
    setConversationId('');
    setDraft('');
    setSendError(null);
    setIsOpening(true);
    setOpenError(null);
    void openRef
      .current({ relatedType: 'ROOM_INQUIRY', relatedId: roomId })
      .then((detail) => {
        if (!cancelled) {
          setConversationId(detail.id);
          requestAnimationFrame(() => {
            if (inputRef.current && !inputRef.current.disabled) {
              inputRef.current.focus();
            } else {
              closeButtonRef.current?.focus();
            }
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setOpenError(
            error instanceof Error
              ? error.message
              : 'Không thể mở cuộc trò chuyện với chủ trọ.',
          );
          requestAnimationFrame(() => closeButtonRef.current?.focus());
        }
      })
      .finally(() => {
        if (!cancelled) setIsOpening(false);
      });
    return () => {
      cancelled = true;
    };
  }, [canChat, roomId]);

  const detailUnreadCount = detailQuery.data?.unreadCount ?? 0;
  useEffect(() => {
    if (conversationId && detailUnreadCount > 0) {
      void markReadRef.current(conversationId).catch(() => {});
    }
  }, [conversationId, detailUnreadCount]);

  useRealtimeChat({
    activeConversationId: conversationId || undefined,
    syncCache: false,
    onMessageNew: (event) => {
      if (
        conversationId &&
        event.conversationId === conversationId &&
        event.message.senderId.toLowerCase() !== (user?.id ?? '').toLowerCase()
      ) {
        void markReadRef.current(conversationId).catch(() => {});
      }
    },
  });

  useEffect(() => {
    if (!conversationId) return;
    let active = true;
    let joined = false;

    const join = async () => {
      const res = await realtimeSocketManager.joinConversation(conversationId);
      if (res.ok) {
        if (active) {
          joined = true;
        } else {
          void realtimeSocketManager.leaveConversation(conversationId);
        }
      }
    };
    void join();

    const offConnect = realtimeSocketManager.onConnect(() => {
      joined = false;
      void join();
    });

    return () => {
      active = false;
      offConnect();
      if (joined) {
        void realtimeSocketManager.leaveConversation(conversationId);
        joined = false;
      }
    };
  }, [conversationId]);

  const messages = detailQuery.data?.messages
    ? mergeAndSortConversationMessages([], detailQuery.data.messages)
    : [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, conversationId]);

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    const targetConvId = conversationId;
    if (!trimmed || !targetConvId || !canSend || isSendingRef.current) return;
    if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
      setSendError(`Tin nhắn tối đa ${CHAT_MESSAGE_MAX_LENGTH} ký tự.`);
      return;
    }
    isSendingRef.current = true;
    setIsSending(true);
    setSendError(null);
    try {
      await sendMessage.mutateAsync({
        conversationId: targetConvId,
        input: { content: trimmed },
      });
      if (activeConvRef.current === targetConvId) {
        setDraft('');
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    } catch (error) {
      if (activeConvRef.current === targetConvId) {
        setSendError(error instanceof Error ? error.message : 'Không thể gửi tin nhắn.');
      }
    } finally {
      isSendingRef.current = false;
      if (activeConvRef.current === targetConvId) {
        setIsSending(false);
      }
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendText(draft);
  };

  return (
    <div className="fixed right-5 bottom-5 z-[60]">
      <section
        role="dialog"
        aria-label={`Nhắn tin với chủ trọ ${landlordName}`}
        className="flex h-[520px] max-h-[calc(100dvh-2.5rem)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_18px_48px_rgba(9,21,64,0.22)]"
      >
        <header className="flex items-center justify-between gap-2 bg-brand px-4 py-3 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-white/15">
              <MessageSquare className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">{landlordName}</p>
              <p className="truncate text-[11px] text-white/80">
                Phòng {roomCode} · {propertyName}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {canChat && conversationId && (
              <Link
                to={ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(conversationId))}
                aria-label="Mở trang tin nhắn đầy đủ"
                title="Mở toàn màn hình"
                className="rounded-md p-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng khung chat chủ trọ"
              className="rounded-md p-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAFA] p-3.5 text-xs">
          {!isAuthenticated || !user ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <LogIn className="mb-3 size-7 text-brand" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">
                Đăng nhập để nhắn tin với chủ trọ
              </p>
              <p className="mt-1 text-xs text-muted">
                Tin nhắn được đồng bộ thời gian thực trong hộp thư RentMate.
              </p>
              <Link
                to={ROUTES.LOGIN}
                className="mt-4 inline-flex min-h-9 items-center justify-center rounded-md bg-brand px-4 text-xs font-semibold text-white hover:bg-[#14229c]"
              >
                Đăng nhập ngay
              </Link>
            </div>
          ) : isOwner ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <p className="text-sm font-semibold text-ink">Bạn là chủ trọ của phòng này</p>
              <p className="mt-1 text-xs text-muted">
                Xem và trả lời tin nhắn từ người thuê trong hộp thư.
              </p>
              <Link
                to={ROUTES.MESSAGES}
                className="mt-4 inline-flex min-h-9 items-center justify-center rounded-md border border-zinc-200 bg-white px-4 text-xs font-semibold text-brand hover:bg-chip"
              >
                Mở hộp thư
              </Link>
            </div>
          ) : isOpening || (conversationId && detailQuery.isLoading) ? (
            <div className="flex h-full items-center justify-center gap-2 text-muted">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Đang kết nối với chủ trọ…</span>
            </div>
          ) : openError ? (
            <div role="alert" className="rounded-md border border-rose-200 bg-rose-50 p-3 text-rose-800">
              {openError}
            </div>
          ) : detailQuery.isError ? (
            <div role="alert" className="rounded-md border border-rose-200 bg-rose-50 p-3 text-rose-800">
              Không tải được lịch sử tin nhắn.
            </div>
          ) : (
            <>
              {isLocked && (
                <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                  <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {detailQuery.data?.lockReason || 'Hội thoại hiện chỉ ở chế độ xem.'}
                  </span>
                </div>
              )}

              {messages.length === 0 && canSend && (
                <div className="space-y-2.5 rounded-lg border border-zinc-200 bg-white p-3.5">
                  <p className="font-semibold text-ink">
                    Bắt đầu trao đổi về phòng {roomCode}
                  </p>
                  <p className="text-muted">Chọn nhanh câu hỏi hoặc nhập tin nhắn bên dưới:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={!canSend || isSending}
                        onClick={() => {
                          void sendText(prompt);
                        }}
                        className="rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 py-1.5 text-left text-[11px] font-medium text-ink transition hover:border-brand/40 hover:text-brand disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => {
                const isMine = msg.senderId.toLowerCase() === user.id.toLowerCase();
                const safeAttachmentUrl = msg.attachment?.url
                  ? getSafeImageUrl(msg.attachment.url)
                  : null;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-5 ${
                        isMine
                          ? 'bg-brand text-white'
                          : 'border border-zinc-200 bg-white text-ink'
                      }`}
                    >
                      {safeAttachmentUrl && (
                        <a
                          href={safeAttachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mb-1.5 block overflow-hidden rounded-md"
                        >
                          <img
                            src={safeAttachmentUrl}
                            alt={msg.attachment?.name || 'Ảnh đính kèm'}
                            className="max-h-44 w-full rounded-md object-cover"
                            loading="lazy"
                          />
                        </a>
                      )}
                      {msg.content && (
                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      )}
                    </div>
                    <span className="mt-1 px-0.5 text-[10px] text-soft tabular-nums">
                      {formatChatTime(msg.createdAt)}
                    </span>
                  </div>
                );
              })}
              <div ref={endRef} />
            </>
          )}
        </div>

        {canChat && conversationId && !openError && detailQuery.data && (
          <form
            onSubmit={handleSubmit}
            className="border-t border-zinc-200 bg-white p-2.5"
          >
            {sendError && (
              <p role="alert" className="mb-1.5 text-[11px] font-medium text-danger">
                {sendError}
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                maxLength={CHAT_MESSAGE_MAX_LENGTH}
                disabled={!canSend || isSending}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={
                  !canSend
                    ? detailQuery.data.lockReason || 'Hội thoại hiện không cho phép gửi tin'
                    : 'Nhập tin nhắn cho chủ trọ…'
                }
                className="h-9 min-w-0 flex-1 rounded-md border border-zinc-200 bg-[#FAFAFA] px-3 text-xs text-ink placeholder:text-soft focus:border-brand focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!draft.trim() || !canSend || isSending}
                aria-label="Gửi tin nhắn"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-brand text-white transition hover:bg-[#14229c] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isSending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
