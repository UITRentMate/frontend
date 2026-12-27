import type { ApiError } from '../types/api.types';
import type {
  MessageCategoryCounts,
  MessageConversationItem,
  MessageFilterCategory,
  MessageListQueryParams,
  MessageListResponse,
  MessagePaginationEntry,
} from '../types/message.types';

/** Single source of truth for messages page size; re-exported from feature constants. */
export const MESSAGES_PAGE_SIZE = 10;
export const MAX_MESSAGES_PAGE_SIZE = 100;

const VALID_FILTER_CATEGORIES: ReadonlySet<string> = new Set<MessageFilterCategory>([
  'ALL',
  'ROOM_RENTAL',
  'ROOM_TOUR',
  'ROOMMATE',
]);

/**
 * Normalizes a non-negative integer value; rejects floats, negatives, and non-numbers.
 */
export function normalizeNonNegativeInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value
    : undefined;
}

/**
 * Formats unread message counts for navbar badges ("1".."5", "+5" above 5, or null when 0/invalid).
 */
export function formatUnreadMessagesBadge(count: unknown): string | null {
  const safeCount = normalizeNonNegativeInt(count);
  if (safeCount === undefined || safeCount === 0) {
    return null;
  }
  return safeCount > 5 ? '+5' : String(safeCount);
}

/** Shared alias for unread count badges across Navbar and notifications. */
export const formatUnreadBadge = formatUnreadMessagesBadge;

/**
 * Normalizes a positive number (>= 1) by flooring finite values.
 */
export function normalizePositiveInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : undefined;
}

/**
 * Determines whether a failed messages query should retry (never retries 4xx client errors).
 */
export function shouldRetryMessagesQuery(failureCount: number, error: Error): boolean {
  const statusCode = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return failureCount < 1;
}

/**
 * Type guard verifying whether a value is a valid message filter category.
 */
export function isValidMessageCategoryFilter(value: unknown): value is MessageFilterCategory {
  return typeof value === 'string' && VALID_FILTER_CATEGORIES.has(value);
}

/**
 * Strips control characters, collapses whitespace, and caps search input at 120 characters.
 */
export function normalizeMessageSearch(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
    .trim();
}

/**
 * Clamps and normalizes list query parameters (`page`, `limit`, `category`, `search`).
 */
export function normalizeMessageQueryParams(
  params: MessageListQueryParams = {}
): Required<MessageListQueryParams> {
  const safePage = normalizePositiveInt(params.page) ?? 1;
  const rawLimit = normalizePositiveInt(params.limit) ?? MESSAGES_PAGE_SIZE;
  const safeLimit = Math.min(rawLimit, MAX_MESSAGES_PAGE_SIZE);
  const safeCategory: MessageFilterCategory = isValidMessageCategoryFilter(params.category)
    ? params.category
    : 'ALL';
  const safeSearch = normalizeMessageSearch(params.search || '');

  return {
    page: safePage,
    limit: safeLimit,
    category: safeCategory,
    search: safeSearch,
  };
}

/**
 * Validates server-provided category counts; returns `undefined` if any count is invalid.
 */
export function normalizeCategoryCounts(raw: unknown): MessageCategoryCounts | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const record = raw as Record<string, unknown>;
  const all = normalizeNonNegativeInt(record.ALL);
  const roomRental = normalizeNonNegativeInt(record.ROOM_RENTAL);
  const roomTour = normalizeNonNegativeInt(record.ROOM_TOUR);
  const roommate =
    record.ROOMMATE === undefined ? 0 : normalizeNonNegativeInt(record.ROOMMATE);

  if (
    all === undefined ||
    roomRental === undefined ||
    roomTour === undefined ||
    roommate === undefined
  ) {
    return undefined;
  }

  return {
    ALL: all,
    ROOM_RENTAL: roomRental,
    ROOM_TOUR: roomTour,
    ROOMMATE: roommate,
  };
}

/**
 * Validates and normalizes a single raw conversation item; returns `null` when missing an `id`.
 */
export function normalizeMessageConversationItem(
  rawItem: unknown
): MessageConversationItem | null {
  if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
    return null;
  }

  const item = rawItem as Partial<MessageConversationItem>;
  if (typeof item.id !== 'string' || !item.id.trim()) {
    return null;
  }

  const participantName =
    typeof item.participantName === 'string' && item.participantName.trim()
      ? item.participantName.trim()
      : 'Người dùng';
  const participantInitials =
    typeof item.participantInitials === 'string' && item.participantInitials.trim()
      ? item.participantInitials.trim()
      : participantName.charAt(0).toUpperCase();

  const normalizedItem: MessageConversationItem = {
    id: item.id.trim(),
    participantName,
    participantInitials,
    avatarTone:
      item.avatarTone === 'brand' || item.avatarTone === 'info' || item.avatarTone === 'eco'
        ? item.avatarTone
        : 'brand',
    category:
      item.category === 'ROOM_RENTAL' ||
      item.category === 'ROOM_TOUR' ||
      item.category === 'ROOMMATE'
        ? item.category
        : 'ROOM_RENTAL',
    roomShortLabel: typeof item.roomShortLabel === 'string' ? item.roomShortLabel : '',
    lastMessagePreview:
      typeof item.lastMessagePreview === 'string' ? item.lastMessagePreview : '',
    lastMessageAt: typeof item.lastMessageAt === 'string' ? item.lastMessageAt : '',
    unreadCount: normalizeNonNegativeInt(item.unreadCount) ?? 0,
  };

  if (typeof item.contractCode === 'string') {
    normalizedItem.contractCode = item.contractCode;
  }
  if (typeof item.categoryBadgeLabel === 'string') {
    normalizedItem.categoryBadgeLabel = item.categoryBadgeLabel;
  }

  return normalizedItem;
}

/**
 * Validates and normalizes the `/messages` response payload before returning it to queries.
 */
export function normalizeMessageListResponse(raw: unknown): MessageListResponse {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Dữ liệu danh sách tin nhắn từ máy chủ không đúng định dạng.');
  }

  const record = raw as Record<string, unknown>;
  if (!Array.isArray(record.items)) {
    throw new Error('Dữ liệu danh sách tin nhắn từ máy chủ thiếu danh sách hội thoại.');
  }

  const items: MessageConversationItem[] = [];
  for (const rawItem of record.items) {
    const normalized = normalizeMessageConversationItem(rawItem);
    if (normalized) {
      items.push(normalized);
    }
  }

  const rawLimit = normalizePositiveInt(record.limit) ?? MESSAGES_PAGE_SIZE;
  const rawTotal = normalizeNonNegativeInt(record.total);
  const total = rawTotal !== undefined ? Math.max(rawTotal, items.length) : items.length;

  return {
    items,
    page: normalizePositiveInt(record.page) ?? 1,
    limit: Math.min(rawLimit, MAX_MESSAGES_PAGE_SIZE),
    total,
    categoryCounts: normalizeCategoryCounts(record.categoryCounts),
    totalUnreadCount: normalizeNonNegativeInt(record.totalUnreadCount),
  };
}

/**
 * Computes per-category conversation counts from an array of conversation items.
 */
export function computeMessageCategoryCounts(
  conversations: readonly MessageConversationItem[]
): MessageCategoryCounts {
  const counts: MessageCategoryCounts = {
    ALL: 0,
    ROOM_RENTAL: 0,
    ROOM_TOUR: 0,
    ROOMMATE: 0,
  };

  if (!Array.isArray(conversations)) {
    return counts;
  }

  for (const item of conversations) {
    if (!item || typeof item !== 'object') continue;
    counts.ALL += 1;
    if (item.category === 'ROOM_RENTAL') {
      counts.ROOM_RENTAL += 1;
    } else if (item.category === 'ROOM_TOUR') {
      counts.ROOM_TOUR += 1;
    } else if (item.category === 'ROOMMATE') {
      counts.ROOMMATE += 1;
    }
  }

  return counts;
}

/**
 * Sums validated non-negative integer unread counts across conversation items.
 */
export function computeTotalUnreadCount(
  conversations: readonly Pick<MessageConversationItem, 'unreadCount'>[]
): number {
  if (!Array.isArray(conversations)) {
    return 0;
  }

  let total = 0;
  for (const item of conversations) {
    if (!item || typeof item !== 'object') continue;
    const count = normalizeNonNegativeInt(item.unreadCount);
    if (count !== undefined) {
      total += count;
    }
  }
  return total;
}

/**
 * Applies search, category filtering, count calculation, and pagination to mock conversations.
 */
export function filterAndPaginateMessages(
  conversations: readonly MessageConversationItem[],
  params: MessageListQueryParams = {}
): MessageListResponse {
  const normalized = normalizeMessageQueryParams(params);
  const safeLimit = normalized.limit;
  const safeCategory = normalized.category;
  const normalizedKeyword = normalized.search.toLowerCase();

  const searchScoped = conversations.filter((item) => {
    if (!normalizedKeyword) return true;
    const haystack = [
      item.participantName,
      item.roomShortLabel,
      item.contractCode || '',
      item.categoryBadgeLabel || '',
      item.lastMessagePreview,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedKeyword);
  });

  const categoryCounts = computeMessageCategoryCounts(searchScoped);
  const totalUnreadCount = computeTotalUnreadCount(conversations);

  const filtered =
    safeCategory === 'ALL'
      ? searchScoped
      : searchScoped.filter((item) => item.category === safeCategory);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(normalized.page, totalPages);
  const startIndex = (safePage - 1) * safeLimit;

  return {
    items: filtered.slice(startIndex, startIndex + safeLimit),
    page: safePage,
    limit: safeLimit,
    total,
    categoryCounts,
    totalUnreadCount,
  };
}

/**
 * Formats 1-based item range, total pages, and clamped page index for pagination labels.
 */
export function formatMessagePaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number; safePage: number } {
  const safeLimit =
    Number.isFinite(limit) && limit >= 1
      ? Math.min(Math.floor(limit), MAX_MESSAGES_PAGE_SIZE)
      : MESSAGES_PAGE_SIZE;
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safePage = Math.min(Math.max(1, Math.floor(page || 1)), totalPages);

  if (safeTotal === 0) {
    return { start: 0, end: 0, totalPages: 1, safePage: 1 };
  }

  const start = (safePage - 1) * safeLimit + 1;
  const end = Math.min(safePage * safeLimit, safeTotal);
  return { start, end, totalPages, safePage };
}

/**
 * Builds condensed pagination buttons and ellipsis markers for the given page and page count.
 */
export function buildMessagePaginationItems(
  currentPage: number,
  totalPages: number
): MessagePaginationEntry[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      kind: 'page' as const,
      page: idx + 1,
    }));
  }

  const entries: MessagePaginationEntry[] = [{ kind: 'page', page: 1 }];
  const windowStart = Math.max(2, safeCurrent - 1);
  const windowEnd = Math.min(safeTotal - 1, safeCurrent + 1);

  if (windowStart > 2) {
    entries.push({ kind: 'ellipsis', key: 'left' });
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    entries.push({ kind: 'page', page: p });
  }
  if (windowEnd < safeTotal - 1) {
    entries.push({ kind: 'ellipsis', key: 'right' });
  }
  entries.push({ kind: 'page', page: safeTotal });
  return entries;
}
