import type {
  IncidentFilterStatus,
  IncidentListItem,
  IncidentListQueryParams,
  IncidentListResponse,
  IncidentPaginationEntry,
  IncidentStatusCounts,
} from '../types';

/** Single source of truth for page size; re-exported from `../constants`. */
export const INCIDENTS_PAGE_SIZE = 10;
export const MAX_INCIDENTS_PAGE_SIZE = 100;

const VALID_INCIDENT_STATUSES: ReadonlySet<string> = new Set([
  'NEW',
  'IN_PROGRESS',
  'PENDING_INSPECTION',
  'CLOSED',
]);

const VALID_FILTER_STATUSES: ReadonlySet<string> = new Set<IncidentFilterStatus>([
  'ALL',
  'NEW',
  'IN_PROGRESS',
  'PENDING_INSPECTION',
  'CLOSED',
]);

export function isValidIncidentStatusFilter(value: unknown): value is IncidentFilterStatus {
  return typeof value === 'string' && VALID_FILTER_STATUSES.has(value);
}

export function normalizeIncidentSearch(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export function normalizeIncidentQueryParams(
  params: IncidentListQueryParams = {}
): Required<IncidentListQueryParams> {
  const safePage =
    typeof params.page === 'number' && Number.isFinite(params.page) && params.page > 0
      ? Math.floor(params.page)
      : 1;
  const rawLimit =
    typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0
      ? Math.floor(params.limit)
      : INCIDENTS_PAGE_SIZE;
  const safeLimit = Math.min(rawLimit, MAX_INCIDENTS_PAGE_SIZE);
  const safeStatus: IncidentFilterStatus = isValidIncidentStatusFilter(params.status)
    ? params.status
    : 'ALL';
  const safeSearch = normalizeIncidentSearch(params.search || '');

  return {
    page: safePage,
    limit: safeLimit,
    status: safeStatus,
    search: safeSearch,
  };
}

export function canInspectIncident(
  incident: Pick<IncidentListItem, 'viewerRole' | 'status'>
): boolean {
  return incident.viewerRole === 'PRIMARY_TENANT' && incident.status === 'PENDING_INSPECTION';
}

export function parseIncidentDMYDate(raw?: string | null): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export function selectPriorityPendingInspectionIncident(
  incidents: readonly IncidentListItem[]
): IncidentListItem | null {
  const pendingItems = incidents.filter((item) => item.status === 'PENDING_INSPECTION');
  if (pendingItems.length === 0) return null;

  let bestItem: IncidentListItem = pendingItems[0];
  let bestTime = parseIncidentDMYDate(bestItem.inspectionDeadline)?.getTime() ?? Number.POSITIVE_INFINITY;

  for (let idx = 1; idx < pendingItems.length; idx += 1) {
    const candidate = pendingItems[idx];
    const candidateTime =
      parseIncidentDMYDate(candidate.inspectionDeadline)?.getTime() ?? Number.POSITIVE_INFINITY;
    if (candidateTime < bestTime) {
      bestItem = candidate;
      bestTime = candidateTime;
    }
  }

  return bestItem;
}

export function computeIncidentStatusCounts(
  incidents: readonly IncidentListItem[]
): IncidentStatusCounts {
  const counts: IncidentStatusCounts = {
    ALL: 0,
    NEW: 0,
    IN_PROGRESS: 0,
    PENDING_INSPECTION: 0,
    CLOSED: 0,
  };

  for (const item of incidents) {
    counts.ALL += 1;
    if (VALID_INCIDENT_STATUSES.has(item.status) && Object.hasOwn(counts, item.status)) {
      counts[item.status] += 1;
    }
  }

  return counts;
}

export function filterAndPaginateIncidents(
  incidents: readonly IncidentListItem[],
  params: IncidentListQueryParams = {}
): IncidentListResponse {
  const normalized = normalizeIncidentQueryParams(params);
  const safeLimit = normalized.limit;
  const safeStatus = normalized.status;
  const normalizedKeyword = normalized.search.toLowerCase();

  const searchScoped = incidents.filter((item) => {
    if (!normalizedKeyword) return true;
    const haystack = [item.incidentCode, item.title, item.description, item.roomShortLabel]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedKeyword);
  });

  const statusCounts = computeIncidentStatusCounts(searchScoped);
  const priorityPendingInspection = selectPriorityPendingInspectionIncident(incidents);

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
    statusCounts,
    priorityPendingInspection,
  };
}

export function formatIncidentPaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number; safePage: number } {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : INCIDENTS_PAGE_SIZE;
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

export function buildIncidentPaginationItems(
  currentPage: number,
  totalPages: number
): IncidentPaginationEntry[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      kind: 'page' as const,
      page: idx + 1,
    }));
  }

  const entries: IncidentPaginationEntry[] = [{ kind: 'page', page: 1 }];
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
