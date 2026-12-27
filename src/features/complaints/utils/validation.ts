import type {
  ComplaintFilterStatus,
  ComplaintListItem,
  ComplaintListQueryParams,
  ComplaintListResponse,
  ComplaintPaginationEntry,
} from '../types';

/** Single source of truth for page size; re-exported from `../constants`. */
export const COMPLAINTS_PAGE_SIZE = 10;
export const MAX_COMPLAINTS_PAGE_SIZE = 100;

const VALID_FILTER_STATUSES: ReadonlySet<string> = new Set<ComplaintFilterStatus>([
  'ALL',
  'PENDING_RECEPTION',
  'VERIFYING',
  'RESOLVED',
]);

export function isValidComplaintStatusFilter(value: unknown): value is ComplaintFilterStatus {
  return typeof value === 'string' && VALID_FILTER_STATUSES.has(value);
}

export function normalizeComplaintSearch(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export function normalizeComplaintQueryParams(
  params: ComplaintListQueryParams = {}
): Required<ComplaintListQueryParams> {
  const safePage =
    typeof params.page === 'number' && Number.isFinite(params.page) && params.page >= 1
      ? Math.floor(params.page)
      : 1;
  const rawLimit =
    typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit >= 1
      ? Math.floor(params.limit)
      : COMPLAINTS_PAGE_SIZE;
  const safeLimit = Math.min(rawLimit, MAX_COMPLAINTS_PAGE_SIZE);
  const safeStatus: ComplaintFilterStatus = isValidComplaintStatusFilter(params.status)
    ? params.status
    : 'ALL';
  const safeSearch = normalizeComplaintSearch(params.search || '');

  return {
    page: safePage,
    limit: safeLimit,
    status: safeStatus,
    search: safeSearch,
  };
}

export function selectActiveHighlightComplaint(
  complaints: readonly ComplaintListItem[]
): ComplaintListItem | null {
  const pendingReception = complaints.find((item) => item.status === 'PENDING_RECEPTION');
  if (pendingReception) return pendingReception;

  const verifying = complaints.find((item) => item.status === 'VERIFYING');
  return verifying ?? null;
}

export function filterAndPaginateComplaints(
  complaints: readonly ComplaintListItem[],
  params: ComplaintListQueryParams = {}
): ComplaintListResponse {
  const normalized = normalizeComplaintQueryParams(params);
  const safeLimit = normalized.limit;
  const safeStatus = normalized.status;
  const normalizedKeyword = normalized.search.toLowerCase();

  const searchScoped = complaints.filter((item) => {
    if (!normalizedKeyword) return true;
    const haystack = [
      item.complaintCode,
      item.linkedIncidentCode,
      item.title,
      item.roomShortLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedKeyword);
  });

  const activeHighlightComplaint = selectActiveHighlightComplaint(complaints);

  const filtered =
    safeStatus === 'ALL'
      ? searchScoped
      : searchScoped.filter((item) => item.status === safeStatus);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(normalized.page, totalPages);
  const startIndex = (safePage - 1) * safeLimit;

  return {
    items: filtered.slice(startIndex, startIndex + safeLimit),
    page: safePage,
    limit: safeLimit,
    total,
    activeHighlightComplaint,
  };
}

export function formatComplaintPaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number; safePage: number } {
  const safeLimit =
    Number.isFinite(limit) && limit >= 1
      ? Math.min(Math.floor(limit), MAX_COMPLAINTS_PAGE_SIZE)
      : COMPLAINTS_PAGE_SIZE;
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

export function buildComplaintPaginationItems(
  currentPage: number,
  totalPages: number
): ComplaintPaginationEntry[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      kind: 'page' as const,
      page: idx + 1,
    }));
  }

  const entries: ComplaintPaginationEntry[] = [{ kind: 'page', page: 1 }];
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
