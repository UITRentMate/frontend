import type { ConversationMessage } from '../types';

export function formatChatTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}

export function getConversationCategoryLabel(category: string): string {
  switch (category) {
    case 'ROOM_TOUR':
      return 'Xem phòng';
    case 'ROOM_RENTAL':
      return 'Thuê & Hợp đồng';
    case 'ROOMMATE':
      return 'Ở ghép';
    default:
      return 'Tất cả';
  }
}

export function getSafeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

/**
 * Merges older and current message batches (BE returns newest-first),
 * deduplicates by message id, and returns them sorted ascending chronologically.
 */
export function mergeAndSortConversationMessages(
  older: ReadonlyArray<ConversationMessage>,
  current: ReadonlyArray<ConversationMessage>,
): ConversationMessage[] {
  const byId = new Map<string, ConversationMessage>();
  for (const msg of older) {
    byId.set(msg.id, msg);
  }
  for (const msg of current) {
    byId.set(msg.id, msg);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const tA = Date.parse(a.createdAt);
    const tB = Date.parse(b.createdAt);
    const safeA = Number.isNaN(tA) ? 0 : tA;
    const safeB = Number.isNaN(tB) ? 0 : tB;
    if (safeA !== safeB) return safeA - safeB;
    return a.id.localeCompare(b.id);
  });
}
