import type { AiRateLimitedError } from '../types';

export const OPEN_AI_CHATBOT_EVENT = 'rentmate:open-ai-chatbot';

export function dispatchOpenAiChatbot(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_AI_CHATBOT_EVENT));
  }
}

export function extractAiRetryAfterSeconds(error: unknown): number | null {
  const err = error as Partial<AiRateLimitedError> | null;
  if (err?.statusCode === 429 && typeof err.retryAfterSeconds === 'number' && err.retryAfterSeconds > 0) {
    return Math.ceil(err.retryAfterSeconds);
  }
  return null;
}

export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path) return false;
  return path.startsWith('/') && !path.startsWith('//');
}
