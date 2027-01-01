import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ImagePlus,
  Lock,
  Send,
  Trash2,
  X,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading } from '@/components/ui';
import { conversationsApi } from '@/features/conversations-api/api/conversationsApi';
import {
  useConversationDetailApi,
  useConversationMutations,
} from '@/features/conversations-api/hooks/useConversations';
import { useRealtimeChat } from '@/features/conversations-api/hooks/useRealtimeChat';
import type {
  ConversationMessage,
  LiveMessageDetailProps,
} from '@/features/conversations-api/types';
import {
  formatChatTime,
  getSafeImageUrl,
  mergeAndSortConversationMessages,
} from '@/features/conversations-api/utils/chatFormatters';
import { realtimeSocketManager } from '@/features/realtime-socket';
import { validateImageUploadFile } from '@/utils/contractValidators';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

export function MessageDetailFeature({ id }: LiveMessageDetailProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const detailQuery = useConversationDetailApi(id);
  const { sendMessage, markRead, deleteConversation } = useConversationMutations();

  const [draftText, setDraftText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [olderMessages, setOlderMessages] = useState<ConversationMessage[]>([]);
  const [nextBefore, setNextBefore] = useState<string | null>(null);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<string | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const lastTypingSentAtRef = useRef<number>(0);
  const isTypingActiveRef = useRef<boolean>(false);
  const joinedRef = useRef(false);
  const isSendingRef = useRef(false);
  const hasSeededCursorRef = useRef(false);
  const markReadRef = useRef(markRead.mutateAsync);

  useEffect(() => {
    markReadRef.current = markRead.mutateAsync;
  }, [markRead.mutateAsync]);

  // RootLayout already mounts useRealtimeChat() for cache syncing; only run local side effects here.
  useRealtimeChat({
    activeConversationId: id,
    syncCache: false,
    onMessageNew: (event) => {
      if (
        event.conversationId === id &&
        event.message.senderId !== user?.id
      ) {
        void markReadRef.current(id).catch(() => {});
      }
    },
    onConversationDeleted: (event) => {
      const removedSelf =
        Boolean(event.removedUserId) &&
        event.removedUserId?.toLowerCase() === (user?.id ?? '').toLowerCase();
      if (event.conversationId === id && (event.hardDeleted || removedSelf)) {
        navigate(ROUTES.MESSAGES, { replace: true });
      }
    },
  });

  // Join Socket.IO conversation room (including on async connect/reconnect) & handle typing indicator
  useEffect(() => {
    let active = true;
    joinedRef.current = false;

    const join = async () => {
      const res = await realtimeSocketManager.joinConversation(id);
      if (res.ok) {
        if (active) {
          joinedRef.current = true;
        } else {
          void realtimeSocketManager.leaveConversation(id);
        }
      }
    };
    void join();

    const offConnect = realtimeSocketManager.onConnect(() => {
      joinedRef.current = false;
      void join();
    });

    const offTyping = realtimeSocketManager.onTyping((event) => {
      if (event.conversationId !== id || event.userId === user?.id) return;
      setTypingUserIds((prev) =>
        event.isTyping
          ? Array.from(new Set([...prev, event.userId]))
          : prev.filter((uid) => uid !== event.userId),
      );
    });

    return () => {
      active = false;
      offConnect();
      offTyping();
      if (isTypingActiveRef.current) {
        void realtimeSocketManager.setTyping(id, false);
      }
      if (joinedRef.current) {
        void realtimeSocketManager.leaveConversation(id);
        joinedRef.current = false;
      }
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      isTypingActiveRef.current = false;
      lastTypingSentAtRef.current = 0;
    };
  }, [id, user?.id]);

  // Mark read on initial open / new unread count
  const detailUnreadCount = detailQuery.data?.unreadCount ?? 0;
  useEffect(() => {
    if (detailUnreadCount > 0) {
      void markReadRef.current(id).catch(() => {});
    }
  }, [id, detailUnreadCount]);

  // Seed pagination cursors once from initial detail fetch
  useEffect(() => {
    if (!detailQuery.data || hasSeededCursorRef.current) return;
    hasSeededCursorRef.current = true;
    setNextBefore(detailQuery.data.nextBefore);
    setHasMoreOlder(detailQuery.data.hasMore);
  }, [detailQuery.data]);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  const clearImage = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLoadOlder = async () => {
    if (!nextBefore || isLoadingOlder) return;
    setIsLoadingOlder(true);
    setSendError(null);
    try {
      const page = await conversationsApi.listMessages(id, {
        before: nextBefore,
        limit: 20,
      });
      setOlderMessages((prev) => mergeAndSortConversationMessages(page.items, prev));
      setNextBefore(page.nextBefore);
      setHasMoreOlder(page.hasMore);
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : 'Không thể tải tin nhắn cũ hơn.',
      );
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const handleDraftChange = (val: string) => {
    setDraftText(val);
    if (sendError) setSendError(null);
    if (!joinedRef.current) return;

    const hasText = val.trim().length > 0;
    if (!hasText) {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      if (isTypingActiveRef.current) {
        isTypingActiveRef.current = false;
        lastTypingSentAtRef.current = 0;
        void realtimeSocketManager.setTyping(id, false);
      }
      return;
    }

    const now = Date.now();
    if (!isTypingActiveRef.current || now - lastTypingSentAtRef.current >= 2000) {
      isTypingActiveRef.current = true;
      lastTypingSentAtRef.current = now;
      void realtimeSocketManager.setTyping(id, true);
    }
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      typingTimerRef.current = null;
      if (joinedRef.current && isTypingActiveRef.current) {
        isTypingActiveRef.current = false;
        void realtimeSocketManager.setTyping(id, false);
      }
    }, 1500);
  };

  const handleSend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draftText.trim();
    if ((!content && !imageFile) || isSendingRef.current) return;

    isSendingRef.current = true;
    setIsSending(true);
    setSendError(null);
    try {
      // Text-only uses Socket.IO first, falling back to REST on DISCONNECTED/ACK_TIMEOUT
      if (!imageFile && content && joinedRef.current) {
        const ack = await realtimeSocketManager.sendMessage(id, content);
        if (ack.ok) {
          setDraftText('');
          if (typingTimerRef.current !== null) {
            window.clearTimeout(typingTimerRef.current);
            typingTimerRef.current = null;
          }
          isTypingActiveRef.current = false;
          lastTypingSentAtRef.current = 0;
          void realtimeSocketManager.setTyping(id, false);
          return;
        }
        if (ack.error !== 'DISCONNECTED' && ack.error !== 'ACK_TIMEOUT') {
          setSendError(ack.message || 'Không thể gửi tin nhắn.');
          return;
        }
      }

      await sendMessage.mutateAsync({
        conversationId: id,
        input: { content: content || undefined, file: imageFile ?? undefined },
      });
      setDraftText('');
      clearImage();
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      isTypingActiveRef.current = false;
      lastTypingSentAtRef.current = 0;
      void realtimeSocketManager.setTyping(id, false);
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : 'Không thể gửi tin nhắn lúc này.',
      );
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  const handleDelete = async () => {
    setSendError(null);
    try {
      await deleteConversation.mutateAsync(id);
      navigate(ROUTES.MESSAGES, { replace: true });
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : 'Không thể xóa cuộc trò chuyện.',
      );
      setConfirmDelete(false);
    }
  };

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải cuộc trò chuyện..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        title="Không tìm thấy cuộc trò chuyện"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Cuộc trò chuyện có thể đã bị xóa hoặc bạn không có quyền truy cập.'
        }
        actionLabel="Quay lại hộp thư"
        onAction={() => navigate(ROUTES.MESSAGES)}
      />
    );
  }

  const conv = detailQuery.data;
  const counterpart =
    conv.participants.find((p) => p.userId !== user?.id) ?? conv.participants[0];
  const title = conv.title || counterpart?.fullName || 'Cuộc trò chuyện';

  const combinedMessages = mergeAndSortConversationMessages(
    olderMessages,
    conv.messages,
  );
  const subtitleParts = [
    conv.metadata.roomCode ? `Phòng ${conv.metadata.roomCode}` : null,
    conv.metadata.propertyName,
  ].filter(Boolean);

  const canSend = conv.canSend && !conv.isLocked;
  const sendingDisabled = isSending || sendMessage.isPending;

  return (
    <section className="mx-auto flex max-w-4xl flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-soft-sm my-4">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={ROUTES.MESSAGES}
            aria-label="Quay lại hộp thư"
            className="rounded-lg p-1.5 text-text-muted hover:bg-canvas hover:text-text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-heading text-base font-bold text-text-primary">
                {title}
              </h1>
              {conv.isLocked && (
                <Badge
                  variant="warning"
                  className="border-border-subtle bg-canvas text-text-secondary"
                >
                  <Lock className="mr-1 h-3 w-3" />
                  Chỉ đọc
                </Badge>
              )}
            </div>
            {subtitleParts.length > 0 && (
              <p className="truncate text-xs text-text-muted">
                {subtitleParts.join(' • ')}
              </p>
            )}
          </div>
        </div>

        {conv.canDelete && (
          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <>
                <span className="text-xs font-medium text-danger">Ẩn hội thoại phía bạn?</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={deleteConversation.isPending}
                  className="!bg-danger !border-danger !text-white"
                  onClick={() => {
                    void handleDelete();
                  }}
                >
                  Xóa
                </Button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Xóa cuộc trò chuyện phía tôi"
                className="rounded-lg p-2 text-text-muted hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {conv.isLocked && (
        <div
          role="status"
          className="border-b border-warning-border bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning-text"
        >
          {conv.lockReason || 'Cuộc trò chuyện này đã bị khóa ở chế độ chỉ đọc.'}
        </div>
      )}

      {/* Messages area */}
      <div className="flex max-h-[60vh] min-h-[340px] flex-col gap-3 overflow-y-auto bg-canvas/40 p-4">
        {hasMoreOlder && (
          <div className="text-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isLoadingOlder}
              onClick={() => {
                void handleLoadOlder();
              }}
            >
              Tải tin nhắn cũ hơn
            </Button>
          </div>
        )}

        {combinedMessages.length === 0 ? (
          <p className="py-16 text-center text-xs text-text-muted">
            Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên.
          </p>
        ) : (
          combinedMessages.map((msg) => {
            const isMine = msg.direction === 'outgoing' || msg.senderId === user?.id;
            const attachUrl = getSafeImageUrl(msg.attachment?.url);
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                {!isMine && (
                  <span className="mb-1 text-[11px] font-medium text-text-muted">
                    {msg.senderName}
                  </span>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm shadow-soft-xs ${
                    isMine
                      ? 'bg-brand-500 text-white'
                      : 'border border-border-subtle bg-white text-text-primary'
                  }`}
                >
                  {attachUrl && (
                    <a href={attachUrl} target="_blank" rel="noopener noreferrer" className="mb-2 block">
                      <img
                        src={attachUrl}
                        alt={msg.attachment?.name || 'Ảnh đính kèm'}
                        className="max-h-60 rounded-lg object-contain"
                      />
                    </a>
                  )}
                  {msg.content && <p className="whitespace-pre-wrap break-words">{msg.content}</p>}
                </div>
                <span className="mt-1 text-[10px] text-text-muted">
                  {formatChatTime(msg.createdAt)}
                </span>
              </div>
            );
          })
        )}

        {typingUserIds.length > 0 && (
          <p className="text-xs italic text-text-muted">Đang nhập tin nhắn...</p>
        )}
      </div>

      {/* Composer */}
      <footer className="border-t border-border-subtle bg-white p-3 space-y-2">
        {sendError && (
          <div
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            {sendError}
          </div>
        )}

        {imagePreviewUrl && imageFile && (
          <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-canvas p-2">
            <img
              src={imagePreviewUrl}
              alt="Ảnh xem trước"
              className="h-14 w-14 rounded-lg object-cover"
            />
            <span className="flex-1 truncate text-xs text-text-secondary">{imageFile.name}</span>
            <button
              type="button"
              onClick={clearImage}
              aria-label="Xóa ảnh đính kèm"
              className="rounded p-1 text-text-muted hover:text-danger"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          <label
            htmlFor="chat-image-upload"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle text-text-secondary transition ${
              canSend ? 'cursor-pointer hover:bg-canvas' : 'cursor-not-allowed opacity-50'
            }`}
          >
            <ImagePlus className="h-4 w-4" />
            <input
              ref={fileInputRef}
              id="chat-image-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={!canSend || sendingDisabled}
              className="sr-only"
              onChange={(event) => {
                const picked = event.target.files?.[0] ?? null;
                if (!picked) {
                  clearImage();
                  return;
                }
                const imgError = validateImageUploadFile(picked, 'Ảnh đính kèm');
                if (imgError) {
                  clearImage();
                  setSendError(imgError);
                  return;
                }
                setSendError(null);
                if (previewRef.current) URL.revokeObjectURL(previewRef.current);
                const nextUrl = URL.createObjectURL(picked);
                previewRef.current = nextUrl;
                setImageFile(picked);
                setImagePreviewUrl(nextUrl);
              }}
            />
          </label>

          <input
            type="text"
            value={draftText}
            disabled={!canSend || sendingDisabled}
            maxLength={2000}
            onChange={(event) => handleDraftChange(event.target.value)}
            placeholder={
              canSend ? 'Nhập tin nhắn...' : 'Cuộc trò chuyện đang ở chế độ chỉ đọc'
            }
            className="h-10 flex-1 rounded-xl border border-border-subtle bg-white px-3.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
          />

          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={sendingDisabled}
            disabled={!canSend || sendingDisabled || (!draftText.trim() && !imageFile)}
            className="h-10"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </footer>
    </section>
  );
}

export default MessageDetailFeature;
