import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { useAiMatchExplanationMutation } from '../hooks/useAiAssistant';
import type { AiMatchExplanationCardProps, AiMatchExplanationResponse } from '../types';
import { extractAiRetryAfterSeconds } from '../utils/uiHelpers';
import { isAiDegradedResponse } from '../utils/validation';

export function AiMatchExplanationCard({
  candidateProfileId,
}: AiMatchExplanationCardProps) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? null;
  const explainMutation = useAiMatchExplanationMutation();

  const [result, setResult] = useState<AiMatchExplanationResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const contextKey = `${userId ?? ''}:${candidateProfileId}`;
  const activeUserIdRef = useRef<string | null>(userId);
  activeUserIdRef.current = userId;
  const activeContextKeyRef = useRef(contextKey);
  activeContextKeyRef.current = contextKey;

  const isCoolingDown = cooldownSeconds > 0;

  useEffect(() => {
    setResult(null);
    setErrorMessage(null);
    setCooldownSeconds(0);
  }, [userId]);

  useEffect(() => {
    setResult(null);
    setErrorMessage(null);
  }, [candidateProfileId]);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  if (!isAuthenticated || user?.role !== 'tenant' || !isValidUuid(candidateProfileId)) {
    return null;
  }

  const handleAnalyze = async () => {
    if (explainMutation.isPending || isCoolingDown) return;
    setErrorMessage(null);
    const requestUserId = userId;
    const requestContextKey = contextKey;
    try {
      const response = await explainMutation.mutateAsync({ candidateProfileId });
      if (activeContextKeyRef.current !== requestContextKey) return;
      setResult(response);
    } catch (error) {
      const retryAfter = extractAiRetryAfterSeconds(error);
      if (retryAfter !== null && activeUserIdRef.current === requestUserId) {
        setCooldownSeconds(retryAfter);
      }
      if (activeContextKeyRef.current !== requestContextKey) return;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể phân tích độ hợp bằng AI lúc này.',
      );
    }
  };

  return (
    <section className="rounded-xl border border-brand-200 bg-brand-50/40 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-bold text-text-primary">
            Phân tích độ phù hợp bằng AI
          </h2>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={explainMutation.isPending}
          disabled={isCoolingDown}
          onClick={() => {
            void handleAnalyze();
          }}
        >
          {isCoolingDown ? `Chờ ${cooldownSeconds}s` : 'Phân tích bằng AI'}
        </Button>
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-danger">
          {errorMessage}
        </p>
      )}

      {!result && !errorMessage && (
        <p className="text-xs text-text-muted">
          Nhấn nút &ldquo;Phân tích bằng AI&rdquo; để nhận giải thích chi tiết điểm tương đồng và lưu ý khi ở ghép (chỉ gọi API khi bạn bấm để tiết kiệm lượt dùng).
        </p>
      )}

      {result && (
        <div className="space-y-3 text-xs">
          {isAiDegradedResponse(result) && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-warning-text"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {result.fallbackNotice ||
                  'Hệ thống AI đang ở chế độ dự phòng — kết quả dựa trên điểm tương thích trực tiếp.'}
              </span>
            </div>
          )}

          <p className="leading-relaxed text-text-primary">{result.summary}</p>

          {result.highlights.length > 0 && (
            <div>
              <p className="font-semibold text-secondary-700">Điểm tương đồng nổi bật</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-text-secondary">
                {result.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.considerations.length > 0 && (
            <div>
              <p className="font-semibold text-warning-text">Điểm cần trao đổi thêm</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-text-secondary">
                {result.considerations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default AiMatchExplanationCard;
