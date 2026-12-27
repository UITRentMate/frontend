import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bot, Send, Sparkles, X } from 'lucide-react';

import { Button } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

import { useAiAssistantQueryMutation } from '../hooks/useAiAssistant';
import type { AiChatEntry, AiChatbotWidgetProps } from '../types';
import {
  buildAiHistoryPayload,
  extractAiRetryAfterSeconds,
  isSafeInternalPath,
  OPEN_AI_CHATBOT_EVENT,
} from '../utils/uiHelpers';
import { AI_LIMITS, isAiDegradedResponse } from '../utils/validation';

export function AiChatbotWidget({ className = '' }: AiChatbotWidgetProps) {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.id ?? null;
  const queryMutation = useAiAssistantQueryMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<AiChatEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const endRef = useRef<HTMLDivElement | null>(null);
  const nextMessageIdRef = useRef(0);
  const activeUserIdRef = useRef<string | null>(userId);
  activeUserIdRef.current = userId;

  const isCoolingDown = cooldownSeconds > 0;

  useEffect(() => {
    setIsOpen(false);
    setQuestion('');
    setMessages([]);
    setErrorMessage(null);
    setCooldownSeconds(0);
  }, [userId]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_AI_CHATBOT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_AI_CHATBOT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Hide chatbot for unauthenticated guests (/ai/assistant/query requires active user)
  if (!isAuthenticated || !user) {
    return null;
  }

  const createMessageId = (prefix: 'u' | 'a') => {
    nextMessageIdRef.current += 1;
    return `${prefix}-${nextMessageIdRef.current}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (queryMutation.isPending || isCoolingDown) return;
    if (trimmed.length < AI_LIMITS.QUESTION_MIN) {
      setErrorMessage(
        `Vui lòng nhập ít nhất ${AI_LIMITS.QUESTION_MIN} ký tự để đặt câu hỏi.`,
      );
      return;
    }

    setErrorMessage(null);
    const history = buildAiHistoryPayload(messages);
    const requestUserId = userId;

    try {
      const response = await queryMutation.mutateAsync({ question: trimmed, history });
      if (activeUserIdRef.current !== requestUserId) return;
      const userEntry: AiChatEntry = {
        id: createMessageId('u'),
        role: 'user',
        content: trimmed,
      };
      const assistantEntry: AiChatEntry = {
        id: createMessageId('a'),
        role: 'assistant',
        content: response.answer,
        degraded: isAiDegradedResponse(response),
        suggestedLinks: (response.suggestedLinks ?? []).filter((link) =>
          isSafeInternalPath(link.path),
        ),
      };
      setMessages((prev) => [...prev, userEntry, assistantEntry]);
      setQuestion('');
    } catch (error) {
      if (activeUserIdRef.current !== requestUserId) return;
      const retryAfter = extractAiRetryAfterSeconds(error);
      if (retryAfter !== null) {
        setCooldownSeconds(retryAfter);
      }
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể gửi câu hỏi tới trợ lý AI.',
      );
    }
  };

  return (
    <div className={`fixed bottom-5 right-5 z-50 ${className}`}>
      {isOpen ? (
        <section
          aria-label="Trợ lý AI RentMate"
          className="flex h-[520px] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xl"
        >
          <header className="flex items-center justify-between bg-brand-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <div>
                <p className="font-heading text-sm font-bold leading-tight">Trợ lý AI RentMate</p>
                <p className="text-[11px] text-white/80">Tra cứu hợp đồng, hóa đơn & vận hành</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng trợ lý AI"
              className="rounded-lg p-1 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 p-3.5 text-xs">
            {messages.length === 0 && (
              <div className="rounded-xl border border-border-subtle bg-white p-3 text-text-secondary">
                <p className="font-semibold text-text-primary">Xin chào, {user.name}!</p>
                <p className="mt-1">
                  Hãy hỏi về hóa đơn tháng này, hợp đồng sắp hết hạn, sự cố cần xử lý hoặc cách sử dụng RentMate.
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-soft-xs ${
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
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  {msg.suggestedLinks && msg.suggestedLinks.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.suggestedLinks.map((link) => (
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
            ))}
            <div ref={endRef} />
          </div>

          <footer className="border-t border-border-subtle bg-white p-3 space-y-2">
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
                disabled={queryMutation.isPending || isCoolingDown}
                onChange={(event) => setQuestion(event.target.value)}
                aria-label="Nhập câu hỏi cho trợ lý AI"
                placeholder="Nhập câu hỏi cho trợ lý AI..."
                className="h-9 flex-1 rounded-xl border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={queryMutation.isPending}
                disabled={!question.trim() || isCoolingDown}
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
          className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-4 text-xs font-bold text-white shadow-lg transition hover:bg-brand-600"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">Trợ lý AI</span>
        </button>
      )}
    </div>
  );
}

export default AiChatbotWidget;
