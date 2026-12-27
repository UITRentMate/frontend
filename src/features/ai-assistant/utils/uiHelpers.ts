import type {
  AiAssistantReference,
  AiHistoryMessage,
  AiRateLimitedError,
} from '../types';
import { AI_LIMITS } from './validation';

export function resolveAssistantReferencePath(
  reference: Pick<AiAssistantReference, 'type' | 'id'>,
  role?: string,
): string | null {
  if (!reference.id || reference.id.length > 120) return null;
  const encodedId = encodeURIComponent(reference.id);
  const normalizedRole = role?.toLowerCase();
  if (normalizedRole === 'admin') {
    switch (reference.type) {
      case 'ROOM':
        return `/admin/listings/${encodedId}`;
      case 'COMPLAINT':
        return `/admin/complaints/${encodedId}`;
      case 'LANDLORD_APPLICATION':
        return `/admin/landlord-kyc/${encodedId}`;
      default:
        return null;
    }
  }
  if (normalizedRole === 'landlord') {
    switch (reference.type) {
      case 'ROOM':
        return `/rooms/${encodedId}`;
      case 'CONTRACT':
        return `/landlord/contracts`;
      case 'INVOICE':
        return `/landlord/utilities-invoices`;
      case 'REPAIR_TICKET':
        return `/landlord/incidents`;
      case 'VIEWING_APPOINTMENT':
      case 'RENTAL_REQUEST':
        return `/landlord/appointments`;
      default:
        return null;
    }
  }
  switch (reference.type) {
    case 'ROOM':
      return `/rooms/${encodedId}`;
    case 'CONTRACT':
      return `/contracts/${encodedId}`;
    case 'INVOICE':
      return `/invoices/${encodedId}`;
    case 'REPAIR_TICKET':
      return `/incidents/${encodedId}`;
    case 'COMPLAINT':
      return `/complaints/${encodedId}`;
    case 'VIEWING_APPOINTMENT':
      return `/viewing-appointments/${encodedId}`;
    case 'RENTAL_REQUEST':
      return `/rental-requests/${encodedId}`;
    default:
      return null;
  }
}

export interface ParsedSseEvent {
  event: string;
  data: string;
}

export function parseSseEventsFromBuffer(buffer: string): {
  events: ParsedSseEvent[];
  remainder: string;
} {
  const normalized = buffer.replace(/\r\n/g, '\n');
  const blocks = normalized.split('\n\n');
  const remainder = blocks.pop() ?? '';
  const events: ParsedSseEvent[] = [];

  for (const block of blocks) {
    if (!block.trim()) continue;
    let eventName = 'message';
    const dataLines: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim() || 'message';
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length > 0) {
      events.push({ event: eventName, data: dataLines.join('\n') });
    }
  }

  return { events, remainder };
}

export const OPEN_AI_CHATBOT_EVENT = 'rentmate:open-ai-chatbot';
export const LANDLORD_CHAT_VISIBILITY_EVENT = 'rentmate:landlord-chat-visibility';

export function dispatchOpenAiChatbot(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_AI_CHATBOT_EVENT));
  }
}

export function dispatchLandlordChatVisibility(open: boolean): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ open: boolean }>(LANDLORD_CHAT_VISIBILITY_EVENT, {
        detail: { open },
      }),
    );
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
