import type { AiHistoryMessage, AiRateLimitedError } from '../types';
import { AI_LIMITS } from './validation';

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

function hasAsciiControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path) return false;
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return false;
  }
  return !hasAsciiControlChar(path);
}

export function buildAiHistoryPayload(
  messages: ReadonlyArray<Pick<AiHistoryMessage, 'role' | 'content'>>,
  maxItems: number = AI_LIMITS.HISTORY_MAX_ITEMS,
  maxContentLength: number = AI_LIMITS.HISTORY_CONTENT_MAX,
): AiHistoryMessage[] {
  if (maxItems <= 0 || maxContentLength <= 0) {
    return [];
  }
  return messages
    .slice(-maxItems)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, maxContentLength).trim(),
    }))
    .filter((item) => item.content.length > 0);
}
