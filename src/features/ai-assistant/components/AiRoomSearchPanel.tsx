import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAiRoomSearchMutation } from '../hooks/useAiAssistant';
import type { AiRoomSearchPanelProps, AiRoomSearchResponse } from '../types';
import { extractAiRetryAfterSeconds, isSafeInternalPath } from '../utils/uiHelpers';
import { AI_LIMITS, isAiDegradedResponse } from '../utils/validation';

export function AiRoomSearchPanel({ onSelectLink, onResults, onClear }: AiRoomSearchPanelProps) {
  const searchMutation = useAiRoomSearchMutation();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AiRoomSearchResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const isCoolingDown = cooldownSeconds > 0;
  const delegatesResults = Boolean(onResults);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < AI_LIMITS.SEARCH_QUERY_MIN || searchMutation.isPending || isCoolingDown) {
      if (trimmed.length < AI_LIMITS.SEARCH_QUERY_MIN) {
        setErrorMessage(
          `Vui lòng nhập ít nhất ${AI_LIMITS.SEARCH_QUERY_MIN} ký tự để mô tả phòng bạn muốn tìm.`,
        );
      }
      return;
    }

    setErrorMessage(null);
    try {
      const response = await searchMutation.mutateAsync({
        query: trimmed,
        page: 1,
        pageSize: delegatesResults ? 12 : 6,
      });
      if (onResults) {
        onResults(trimmed, response);
      } else {
        setResult(response);
      }
    } catch (error) {
      const retryAfter = extractAiRetryAfterSeconds(error);
      if (retryAfter !== null) {
        setCooldownSeconds(retryAfter);
      }
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tìm phòng bằng AI lúc này.',
      );
    }
  };

  const safeSuggestedLinks = result
    ? result.suggestedLinks.filter((link) => isSafeInternalPath(link.path))
    : [];

  return (
    <div className="mt-4 w-full max-w-3xl rounded-xl border border-white/20 bg-white/95 p-3 text-left text-text-primary shadow-md sm:p-3.5">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-500" />
          <input
            type="text"
            value={query}
            maxLength={AI_LIMITS.SEARCH_QUERY_MAX}
            disabled={searchMutation.isPending || isCoolingDown}
            onChange={(event) => {
              setQuery(event.target.value);
              if (!event.target.value.trim()) {
                onClear?.();
              }
            }}
            aria-label="Mô tả phòng bạn muốn tìm bằng AI"
            placeholder="Ví dụ: Phòng gần UIT dưới 3tr5, có máy lạnh, nuôi mèo..."
            className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={searchMutation.isPending}
          disabled={isCoolingDown}
          className="h-11 whitespace-nowrap px-5"
        >
          {isCoolingDown ? `Chờ ${cooldownSeconds}s` : 'Tìm bằng AI'}
        </Button>
      </form>

      {errorMessage && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-danger">
          {errorMessage}
        </p>
      )}

      {!delegatesResults && result && (
        <div className="mt-4 space-y-3 border-t border-border-subtle pt-3 text-xs">
          {isAiDegradedResponse(result) && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-warning-text"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {result.fallbackNotice ||
                  'AI đang dùng bộ phân tích từ khóa dự phòng để tìm phòng phù hợp.'}
              </span>
            </div>
          )}

          {result.rooms.length === 0 ? (
            <p className="text-text-muted">
              Chưa tìm thấy phòng khớp mô tả. Thử nới lỏng ngân sách hoặc khu vực.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {result.rooms.map((room) => {
                const roomPath = ROUTES.ROOM_DETAIL.replace(
                  ':id',
                  encodeURIComponent(room.roomId),
                );
                return (
                  <Link
                    key={room.roomId}
                    to={roomPath}
                    onClick={() => onSelectLink?.(roomPath)}
                    className="rounded-xl border border-border-subtle bg-canvas/40 p-3 transition hover:border-brand-300"
                  >
                    <p className="font-semibold text-text-primary">
                      {room.title} ({room.roomCode})
                    </p>
                    <p className="mt-0.5 text-brand-600 font-bold">
                      {room.monthlyRent.toLocaleString('vi-VN')} đ/tháng • {room.areaM2} m²
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-text-muted">{room.address}</p>
                    {room.matchExplanation && (
                      <p className="mt-1 text-[11px] text-text-secondary">
                        {room.matchExplanation}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          {result.suggestedAdjustments.length > 0 && (
            <div className="rounded-lg border border-border-subtle bg-canvas/50 px-3 py-2">
              <p className="font-semibold text-text-primary">Gợi ý điều chỉnh tìm kiếm</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-text-secondary">
                {result.suggestedAdjustments.map((adjustment) => (
                  <li key={adjustment}>{adjustment}</li>
                ))}
              </ul>
            </div>
          )}

          {safeSuggestedLinks.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {safeSuggestedLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => onSelectLink?.(link.path)}
                  className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 hover:bg-brand-100"
                >
                  {link.label} →
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AiRoomSearchPanel;
