import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bot, RotateCcw, Send, Sparkles, X } from 'lucide-react';

import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/hooks/useAuth';

import { aiAssistantApi } from '../api/aiAssistantApi';
import type {
  AiAssistantHistoryMessage,
  AiChatEntry,
  AiChatbotWidgetProps,
  AiPendingAction,
} from '../types';
import {
  buildAiHistoryPayload,
  extractAiRetryAfterSeconds,
  isSafeInternalPath,
  LANDLORD_CHAT_VISIBILITY_EVENT,
  OPEN_AI_CHATBOT_EVENT,
  resolveAssistantReferencePath,
} from '../utils/uiHelpers';
import { AI_LIMITS, isAiDegradedResponse } from '../utils/validation';
import { AiActionDraftCard } from './AiActionDraftCard';
import { AiRoomPreviewCards } from './AiRoomPreviewCards';

function mapHistoryRowToEntry(row: AiAssistantHistoryMessage): AiChatEntry {
  const meta = row.metadata;
  return {
    id: row.id,
    serverId: row.id,
    role: row.role,
    content: row.content,
    degraded: meta?.aiStatus === 'DEGRADED' || Boolean(meta?.fallbackUsed),
    references: meta?.references ?? [],
    suggestedLinks: (meta?.suggestedLinks ?? []).filter((link) => isSafeInternalPath(link.path)),
    roomCards: meta?.roomCards ?? [],
    pendingAction: meta?.pendingAction ?? null,
  };
}

function renderSimpleBoldText(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*\n]+\*\*)/g);
  return segments.map((segment, idx) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return segment;
  });
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Đang trả lời">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:300ms]" />
    </span>
  );
}

export function AiChatbotWidget({ className = '' }: AiChatbotWidgetProps) {
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? null;

  const [isOpen, setIsOpen] = useState(false);
  const [landlordChatOpen, setLandlordChatOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<AiChatEntry[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);
  const nextMessageIdRef = useRef(0);
  const activeUserIdRef = useRef<string | null>(userId);
  const streamAbortRef = useRef<AbortController | null>(null);
  activeUserIdRef.current = userId;

  const isCoolingDown = cooldownSeconds > 0;

  useEffect(() => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setIsOpen(false);
    setQuestion('');
    setMessages([]);
    setIsLoadingHistory(false);
    setHasLoadedHistory(false);
    setIsStreaming(false);
    setIsClearing(false);
    setErrorMessage(null);
    setCooldownSeconds(0);
  }, [userId]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleLandlordVisibility = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      setLandlordChatOpen(Boolean(custom.detail?.open));
    };
    window.addEventListener(OPEN_AI_CHATBOT_EVENT, handleOpen);
    window.addEventListener(LANDLORD_CHAT_VISIBILITY_EVENT, handleLandlordVisibility);
    return () => {
      window.removeEventListener(OPEN_AI_CHATBOT_EVENT, handleOpen);
      window.removeEventListener(LANDLORD_CHAT_VISIBILITY_EVENT, handleLandlordVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !isAuthenticated || !userId || hasLoadedHistory) return;
    const controller = new AbortController();
    const requestUserId = userId;
    setIsLoadingHistory(true);
    aiAssistantApi
      .getHistory(controller.signal)
      .then((rows) => {
        if (activeUserIdRef.current !== requestUserId) return;
        setMessages((prev) => (prev.length > 0 ? prev : rows.map(mapHistoryRowToEntry)));
        setHasLoadedHistory(true);
      })
      .catch(() => {
        if (activeUserIdRef.current !== requestUserId || controller.signal.aborted) return;
        setErrorMessage('Không thể tải lịch sử trò chuyện. Vui lòng đóng và mở lại để thử lại.');
      })
      .finally(() => {
        if (activeUserIdRef.current === requestUserId) {
          setIsLoadingHistory(false);
        }
      });
    return () => controller.abort();
  }, [isOpen, isAuthenticated, userId, hasLoadedHistory]);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
    }
  }, [messages, isOpen, isStreaming]);

  useEffect(() => () => streamAbortRef.current?.abort(), []);

  const handlePersistActionStatus = useCallback(
    async (
      messageServerId: string,
      status: 'SUBMITTED' | 'CANCELLED',
      resultId?: string,
      resultPath?: string,
    ) => {
      await aiAssistantApi.updateActionStatus(messageServerId, {
        status,
        ...(resultId ? { resultId } : {}),
        ...(resultPath ? { resultPath } : {}),
      });
    },
    [],
  );

  // Hide chatbot for unauthenticated guests
  if (!isAuthenticated || !user) {
    return null;
  }

  const createMessageId = (prefix: 'u' | 'a') => {
    nextMessageIdRef.current += 1;
    return `${prefix}-${nextMessageIdRef.current}`;
  };

  const handleClearHistory = async () => {
    if (isStreaming || isClearing) return;
    const requestUserId = userId;
    setIsClearing(true);
    setErrorMessage(null);
    try {
      await aiAssistantApi.clearHistory();
      if (activeUserIdRef.current !== requestUserId) return;
      setMessages([]);
      toast.success('Đã bắt đầu cuộc trò chuyện mới.');
    } catch (error) {
      if (activeUserIdRef.current !== requestUserId) return;
      toast.error(
        error instanceof Error ? error.message : 'Không thể làm mới cuộc trò chuyện.',
      );
    } finally {
      if (activeUserIdRef.current === requestUserId) {
        setIsClearing(false);
      }
    }
  };

  const handleActionStatusChange = (entryId: string, nextAction: AiPendingAction) => {
    setMessages((prev) =>
      prev.map((item) =>
        item.id === entryId ? { ...item, pendingAction: nextAction } : item,
      ),
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (isStreaming || isCoolingDown) return;
    if (trimmed.length < AI_LIMITS.QUESTION_MIN) {
      setErrorMessage(
        `Vui lòng nhập ít nhất ${AI_LIMITS.QUESTION_MIN} ký tự để đặt câu hỏi.`,
      );
      return;
    }

    setErrorMessage(null);
    const history = buildAiHistoryPayload(messages);
    const requestUserId = userId;
    const userLocalId = createMessageId('u');
    const assistantLocalId = createMessageId('a');

    setQuestion('');
    setIsStreaming(true);
    setMessages((prev) => [
      ...prev,
      { id: userLocalId, role: 'user', content: trimmed },
      { id: assistantLocalId, role: 'assistant', content: '', isStreaming: true },
    ]);

    const controller = new AbortController();
    streamAbortRef.current = controller;
    let userMsgPersisted = false;

    try {
      const done = await aiAssistantApi.streamAssistant(
        { question: trimmed, history },
        {
          onStart: ({ userMessageId }) => {
            if (activeUserIdRef.current !== requestUserId) return;
            userMsgPersisted = true;
            setMessages((prev) =>
              prev.map((item) =>
                item.id === userLocalId ? { ...item, serverId: userMessageId } : item,
              ),
            );
          },
          onDelta: (delta) => {
            if (activeUserIdRef.current !== requestUserId) return;
            setMessages((prev) =>
              prev.map((item) =>
                item.id === assistantLocalId
                  ? { ...item, content: item.content + delta }
                  : item,
              ),
            );
          },
        },
        controller.signal,
      );

      if (activeUserIdRef.current !== requestUserId) return;
      setMessages((prev) =>
        prev.map((item) =>
          item.id === assistantLocalId
            ? {
                ...item,
                serverId: done.assistantMessageId,
                content: done.answer,
                isStreaming: false,
                degraded: isAiDegradedResponse(done),
                references: done.references ?? [],
                suggestedLinks: (done.suggestedLinks ?? []).filter((link) =>
                  isSafeInternalPath(link.path),
                ),
                roomCards: done.roomCards ?? [],
                pendingAction: done.pendingAction ?? null,
              }
            : item,
        ),
      );
    } catch (error) {
      if (activeUserIdRef.current !== requestUserId || controller.signal.aborted) return;
      const retryAfter = extractAiRetryAfterSeconds(error);
      if (retryAfter !== null) {
        setCooldownSeconds(retryAfter);
      }
      setMessages((prev) =>
        prev.filter((item) => item.id !== assistantLocalId && (userMsgPersisted || item.id !== userLocalId)),
      );
      if (!userMsgPersisted) {
        setQuestion(trimmed);
      }
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể gửi câu hỏi tới trợ lý AI.',
      );
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
      }
      if (activeUserIdRef.current === requestUserId) {
        setIsStreaming(false);
      }
    }
  };

  return (
    <div className={`fixed bottom-5 right-5 z-40 ${landlordChatOpen ? 'hidden' : ''} ${className}`}>
      {isOpen ? (
        <section
          aria-label="Trợ lý AI RentMate"
          className="flex h-[560px] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xl"
        >
          <header className="flex items-center justify-between bg-brand-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <div>
                <p className="font-heading text-sm font-bold leading-tight">Trợ lý AI RentMate</p>
                <p className="text-[11px] text-white/80">Tìm phòng, hợp đồng, hóa đơn & sự cố</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  disabled={isStreaming || isClearing}
                  aria-label="Cuộc trò chuyện mới"
                  title="Cuộc trò chuyện mới"
                  className="rounded-lg p-1.5 text-white/90 hover:bg-white/15 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng trợ lý AI"
                className="rounded-lg p-1.5 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 p-3.5 text-xs">
            {isLoadingHistory ? (
              <div className="flex items-center justify-center py-8">
                <TypingDots />
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-xl border border-border-subtle bg-white p-3 text-text-secondary">
                <p className="font-semibold text-text-primary">Xin chào, {user.name}!</p>
                <p className="mt-1 leading-relaxed">
                  Bạn có thể nhờ mình tìm phòng trống, kiểm tra hóa đơn còn nợ, xem hợp đồng, báo sự cố hoặc đặt lịch xem phòng.
                </p>
              </div>
            ) : null}

            {messages.map((msg) => {
              const shownRoomIds = new Set((msg.roomCards ?? []).map((r) => r.roomId));
              const refLinks = (msg.references ?? [])
                .filter((ref) => !(ref.type === 'ROOM' && shownRoomIds.has(ref.id)))
                .map((ref) => {
                  const path = resolveAssistantReferencePath(ref, user.role);
                  return path && isSafeInternalPath(path) ? { label: ref.label, path } : null;
                })
                .filter((item): item is { label: string; path: string } => item !== null)
                .filter(
                  (item) => !(msg.suggestedLinks ?? []).some((s) => s.path === item.path),
                )
                .slice(0, 4);
              const allLinks = [
                ...(msg.suggestedLinks ?? []),
                ...refLinks,
              ].filter(
                (item, idx, arr) => arr.findIndex((other) => other.path === item.path) === idx,
              );

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-soft-xs ${
                      msg.role === 'user'
                        ? 'bg-brand-500 text-white'
                        : 'border border-border-subtle bg-white text-text-primary'
                    }`}
                  >
                    {msg.degraded && (
                      <div
                        role="status"
                        className="mb-2 flex items-center gap-1.5 rounded-lg border border-warning-border bg-warning-soft px-2.5 py-1.5 text-[11px] font-medium text-warning-text"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>AI đang ở chế độ dự phòng, kết quả có thể rút gọn.</span>
                      </div>
                    )}

                    {msg.role === 'assistant' && msg.isStreaming && !msg.content ? (
                      <TypingDots />
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {msg.role === 'assistant' ? renderSimpleBoldText(msg.content) : msg.content}
                      </p>
                    )}

                    {msg.role === 'assistant' && msg.roomCards && msg.roomCards.length > 0 && (
                      <AiRoomPreviewCards
                        rooms={msg.roomCards}
                        onNavigate={() => setIsOpen(false)}
                      />
                    )}

                    {msg.role === 'assistant' && msg.pendingAction && (
                      <AiActionDraftCard
                        action={msg.pendingAction}
                        messageServerId={msg.serverId}
                        onStatusChange={(next) => handleActionStatusChange(msg.id, next)}
                        onPersistStatus={handlePersistActionStatus}
                        onNavigate={() => setIsOpen(false)}
                      />
                    )}

                    {msg.role === 'assistant' && !msg.isStreaming && allLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {allLinks.map((link) => (
                          <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            {link.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <footer className="space-y-2 border-t border-border-subtle bg-white p-3">
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-danger-border bg-danger-soft px-2.5 py-1.5 text-[11px] font-medium text-danger"
              >
                {errorMessage}
              </p>
            )}
            {isCoolingDown && (
              <p
                role="status"
                className="rounded-lg border border-warning-border bg-warning-soft px-2.5 py-1.5 text-[11px] font-semibold text-warning-text"
              >
                Vui lòng chờ {cooldownSeconds} giây trước khi gửi câu hỏi tiếp theo.
              </p>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={question}
                maxLength={AI_LIMITS.QUESTION_MAX}
                disabled={isStreaming || isLoadingHistory || isCoolingDown}
                onChange={(event) => setQuestion(event.target.value)}
                aria-label="Nhập câu hỏi cho trợ lý AI"
                placeholder="Nhập câu hỏi cho trợ lý AI..."
                className="h-9 flex-1 rounded-xl border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isStreaming}
                disabled={!question.trim() || isLoadingHistory || isCoolingDown}
                aria-label="Gửi câu hỏi"
                className="h-9"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </form>
          </footer>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Mở trợ lý AI RentMate"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg transition hover:bg-brand-600"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">Trợ lý AI</span>
        </button>
      )}
    </div>
  );
}

export default AiChatbotWidget;
