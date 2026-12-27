import { useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';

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
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-[#FAFAFA] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-sm border border-brand-200 bg-brand-50 text-brand-600">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-base font-bold text-text-primary">
              Phân tích độ phù hợp bằng AI
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Tổng hợp điểm tương đồng và những điểm hai bạn nên trao đổi trước khi ở ghép.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          isLoading={explainMutation.isPending}
          disabled={isCoolingDown}
          onClick={() => {
            void handleAnalyze();
          }}
        >
          {isCoolingDown
            ? `Chờ ${cooldownSeconds}s`
            : result
              ? 'Phân tích lại'
              : 'Phân tích bằng AI'}
        </Button>
      </div>

      <div className="px-5 py-5 sm:px-6">
        {errorMessage && (
          <p role="alert" className="text-sm font-medium text-danger">
            {errorMessage}
          </p>
        )}

        {!result && !errorMessage && (
          <p className="text-sm leading-6 text-text-muted">
            Nhấn nút <strong className="font-semibold text-text-primary">Phân tích bằng AI</strong> để nhận tóm tắt dễ đọc về mức độ hợp nếp sống giữa hai bạn.
          </p>
        )}

        {result && (
          <div className="space-y-5">
            {isAiDegradedResponse(result) && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-sm text-warning-text"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {result.fallbackNotice ||
                    'Hệ thống AI đang ở chế độ dự phòng — kết quả dựa trên điểm tương thích trực tiếp.'}
                </span>
              </div>
            )}

            <p className="border-l-2 border-brand-500 pl-4 text-sm leading-6 text-text-primary sm:text-[15px] sm:leading-7">
              {result.summary}
            </p>

            {(result.highlights.length > 0 || result.considerations.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {result.highlights.length > 0 && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-secondary-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Điểm tương đồng nổi bật
                    </p>
                    <ul className="space-y-2.5 text-sm leading-6 text-text-primary">
                      {result.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary-500"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.considerations.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-warning-text">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Điểm cần trao đổi thêm
                    </p>
                    <ul className="space-y-2.5 text-sm leading-6 text-text-primary">
                      {result.considerations.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-warning"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default AiMatchExplanationCard;
