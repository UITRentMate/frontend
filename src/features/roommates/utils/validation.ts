import type { ApiError } from '../../../types/api.types';
import type {
  RoommateCandidate,
  RoommateDemoScenario,
  RoommateFilterValues,
  RoommateGender,
  RoommateLifestyleTag,
  RoommateListQueryParams,
  RoommateListResponse,
  RoommateMyProfile,
  RoommatePaginationEntry,
  RoommateSortOption,
  RoommateViewState,
} from '../types/roommates.types';

/** Default number of candidate cards per page. */
export const ROOMMATES_PAGE_SIZE = 10;
/** Maximum supported page size for roommate search queries. */
export const MAX_ROOMMATES_PAGE_SIZE = 100;
/** Minimum allowed roommate monthly budget in VND. */
export const ROOMMATE_MIN_BUDGET = 1500000;
/** Maximum allowed roommate monthly budget in VND. */
export const ROOMMATE_MAX_BUDGET = 8000000;
/** Budget slider increment in VND. */
export const ROOMMATE_BUDGET_STEP = 100000;

/** Default filter values matching a new tenant's profile preferences. */
export const DEFAULT_ROOMMATE_FILTERS: RoommateFilterValues = {
  gender: 'MALE',
  maxBudget: 3500000,
  area: 'QUAN_10',
  lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
};

const VALID_GENDERS: ReadonlySet<string> = new Set<RoommateGender>(['MALE', 'FEMALE']);
const VALID_LIFESTYLES: ReadonlySet<string> = new Set<RoommateLifestyleTag>([
  'NO_SMOKING',
  'SLEEP_BEFORE_23_30',
  'QUIET_SHARED_SPACE',
  'ENJOY_COOKING',
]);
const VALID_SORTS: ReadonlySet<string> = new Set<RoommateSortOption>([
  'MATCH_DESC',
  'MATCH_ASC',
  'BUDGET_ASC',
]);
const VALID_SCENARIOS: ReadonlySet<string> = new Set<RoommateDemoScenario>([
  'DEFAULT',
  'NO_PROFILE',
  'MATCHING_DISABLED',
  'EMPTY_RESULTS',
]);

const BIDI_AND_CONTROL_REGEX = /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

/** Type guard for supported roommate gender filter values. */
export function isValidRoommateGender(value: unknown): value is RoommateGender {
  return typeof value === 'string' && VALID_GENDERS.has(value);
}

/** Type guard for supported roommate lifestyle preference tags. */
export function isValidRoommateLifestyle(value: unknown): value is RoommateLifestyleTag {
  return typeof value === 'string' && VALID_LIFESTYLES.has(value);
}

/** Type guard for supported sort options. */
export function isValidRoommateSort(value: unknown): value is RoommateSortOption {
  return typeof value === 'string' && VALID_SORTS.has(value);
}

/** Type guard for dev-only roommate mock scenarios. */
export function isValidRoommateScenario(value: unknown): value is RoommateDemoScenario {
  return typeof value === 'string' && VALID_SCENARIOS.has(value);
}

/** Strips control/BiDi chars, collapses whitespace, and limits keyword length to 100 chars. */
export function normalizeRoommateSearch(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(BIDI_AND_CONTROL_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100)
    .trim();
}

/** Clamps and snaps budget values to `[1_500_000, 8_000_000]` in 100,000 VND steps. */
export function clampRoommateBudget(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_ROOMMATE_FILTERS.maxBudget;
  }
  const clamped = Math.min(Math.max(value, ROOMMATE_MIN_BUDGET), ROOMMATE_MAX_BUDGET);
  return Math.round(clamped / ROOMMATE_BUDGET_STEP) * ROOMMATE_BUDGET_STEP;
}

function sanitizeLifestyles(raw: unknown): RoommateLifestyleTag[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<RoommateLifestyleTag>();
  for (const tag of raw) {
    if (isValidRoommateLifestyle(tag)) {
      unique.add(tag);
    }
  }
  return Array.from(unique);
}

/** Normalizes query parameters before sending to API or running mock filters. */
export function normalizeRoommateQueryParams(
  params: RoommateListQueryParams = {}
): Required<RoommateListQueryParams> {
  const safePage =
    typeof params.page === 'number' && Number.isFinite(params.page) && params.page >= 1
      ? Math.floor(params.page)
      : 1;
  const rawLimit =
    typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit >= 1
      ? Math.floor(params.limit)
      : ROOMMATES_PAGE_SIZE;
  const safeArea = normalizeRoommateSearch(params.area) || DEFAULT_ROOMMATE_FILTERS.area;

  return {
    page: safePage,
    limit: Math.min(rawLimit, MAX_ROOMMATES_PAGE_SIZE),
    search: normalizeRoommateSearch(params.search),
    gender: isValidRoommateGender(params.gender)
      ? params.gender
      : DEFAULT_ROOMMATE_FILTERS.gender,
    maxBudget:
      params.maxBudget !== undefined
        ? clampRoommateBudget(params.maxBudget)
        : DEFAULT_ROOMMATE_FILTERS.maxBudget,
    area: safeArea,
    lifestyles:
      params.lifestyles !== undefined
        ? sanitizeLifestyles(params.lifestyles)
        : [...DEFAULT_ROOMMATE_FILTERS.lifestyles],
    sort: isValidRoommateSort(params.sort) ? params.sort : 'MATCH_DESC',
    scenario: isValidRoommateScenario(params.scenario) ? params.scenario : 'DEFAULT',
  };
}

/** Formats VND currency cleanly for the budget filter readout (`3.500.000`). */
export function formatRoommateBudgetVnd(amount: number): string {
  const safe = clampRoommateBudget(amount);
  return new Intl.NumberFormat('vi-VN').format(safe);
}

/** Formats monthly budget in millions (`~2.5 triệu/tháng`). */
export function formatRoommateBudgetMillion(millions: number): string {
  const safe = typeof millions === 'number' && Number.isFinite(millions) && millions > 0
    ? millions
    : 0;
  return `~${safe.toFixed(1)} triệu/tháng`;
}

/** Never retries 4xx client errors; retries transient errors once. */
export function shouldRetryRoommatesQuery(failureCount: number, error: unknown): boolean {
  const statusCode = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return failureCount < 1;
}

function readCleanText(value: unknown, fallback = '', maxLen = 120): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(BIDI_AND_CONTROL_REGEX, '').trim().slice(0, maxLen).trim();
  return cleaned || fallback;
}

function normalizeCandidateItem(rawItem: unknown): RoommateCandidate | null {
  if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) return null;
  const item = rawItem as Record<string, unknown>;
  const id = readCleanText(item.id, '', 100);
  if (!id || id === '.' || id === '..') return null;

  const rawScore = typeof item.matchScore === 'number' && Number.isFinite(item.matchScore)
    ? Math.round(item.matchScore)
    : 0;
  const rawAge = typeof item.age === 'number' && Number.isFinite(item.age) && item.age >= 16
    ? Math.floor(item.age)
    : 20;
  const budgetVnd = clampRoommateBudget(item.monthlyBudgetVnd);
  const rawMillion =
    typeof item.monthlyBudgetMillion === 'number' &&
    Number.isFinite(item.monthlyBudgetMillion) &&
    item.monthlyBudgetMillion > 0
      ? item.monthlyBudgetMillion
      : budgetVnd / 1000000;

  return {
    id,
    code: readCleanText(item.code, id, 40),
    displayName: readCleanText(item.displayName, 'Ứng viên', 100),
    age: rawAge,
    gender: isValidRoommateGender(item.gender) ? item.gender : 'MALE',
    university: readCleanText(item.university, 'Chưa cập nhật', 120),
    hometown: readCleanText(item.hometown, '', 80),
    districtLabel: readCleanText(item.districtLabel, 'Chưa cập nhật', 80),
    areaKey: readCleanText(item.areaKey, 'ALL', 40),
    monthlyBudgetMillion: rawMillion,
    monthlyBudgetVnd: budgetVnd,
    matchScore: Math.min(Math.max(rawScore, 0), 100),
    lifestyles: sanitizeLifestyles(item.lifestyles),
    connectionSent: Boolean(item.connectionSent),
  };
}

function normalizeMyProfile(rawProfile: unknown): RoommateMyProfile {
  if (!rawProfile || typeof rawProfile !== 'object' || Array.isArray(rawProfile)) {
    return {
      hasProfile: true,
      isMatchingEnabled: true,
      defaultFilters: { ...DEFAULT_ROOMMATE_FILTERS },
    };
  }
  const p = rawProfile as Record<string, unknown>;
  const rawDefaults =
    p.defaultFilters && typeof p.defaultFilters === 'object' && !Array.isArray(p.defaultFilters)
      ? (p.defaultFilters as Record<string, unknown>)
      : {};

  return {
    hasProfile: p.hasProfile !== false,
    isMatchingEnabled: p.isMatchingEnabled !== false,
    defaultFilters: {
      gender: isValidRoommateGender(rawDefaults.gender)
        ? rawDefaults.gender
        : DEFAULT_ROOMMATE_FILTERS.gender,
      maxBudget:
        rawDefaults.maxBudget !== undefined
          ? clampRoommateBudget(rawDefaults.maxBudget)
          : DEFAULT_ROOMMATE_FILTERS.maxBudget,
      area: readCleanText(rawDefaults.area, DEFAULT_ROOMMATE_FILTERS.area, 40),
      lifestyles:
        rawDefaults.lifestyles !== undefined
          ? sanitizeLifestyles(rawDefaults.lifestyles)
          : [...DEFAULT_ROOMMATE_FILTERS.lifestyles],
    },
  };
}

/** Validates and normalizes the `/roommates` response payload. */
export function normalizeRoommateListResponse(raw: unknown): RoommateListResponse {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Dữ liệu danh sách tìm bạn ở ghép từ máy chủ không đúng định dạng.');
  }
  const record = raw as Record<string, unknown>;
  if (!Array.isArray(record.items)) {
    throw new Error('Dữ liệu danh sách tìm bạn ở ghép thiếu danh sách ứng viên.');
  }

  const items: RoommateCandidate[] = [];
  const seenIds = new Set<string>();
  for (const rawItem of record.items) {
    const normalized = normalizeCandidateItem(rawItem);
    if (!normalized || seenIds.has(normalized.id)) continue;
    seenIds.add(normalized.id);
    items.push(normalized);
  }

  const page =
    typeof record.page === 'number' && Number.isFinite(record.page) && record.page >= 1
      ? Math.floor(record.page)
      : 1;
  const rawLimit =
    typeof record.limit === 'number' && Number.isFinite(record.limit) && record.limit >= 1
      ? Math.floor(record.limit)
      : ROOMMATES_PAGE_SIZE;
  const rawTotal =
    typeof record.total === 'number' && Number.isInteger(record.total) && record.total >= 0
      ? record.total
      : items.length;

  return {
    items,
    page,
    limit: Math.min(rawLimit, MAX_ROOMMATES_PAGE_SIZE),
    total: Math.max(rawTotal, items.length),
    myProfile: normalizeMyProfile(record.myProfile),
  };
}

function compareRoommateCandidates(
  a: RoommateCandidate,
  b: RoommateCandidate,
  sort: RoommateSortOption
): number {
  if (sort === 'MATCH_ASC') return a.matchScore - b.matchScore;
  if (sort === 'BUDGET_ASC') return a.monthlyBudgetVnd - b.monthlyBudgetVnd;
  return b.matchScore - a.matchScore;
}

/** Filters, sorts, and paginates mock candidates according to applied query params and scenario. */
export function filterAndSortRoommates(
  candidates: readonly RoommateCandidate[],
  baseProfile: RoommateMyProfile,
  params: RoommateListQueryParams = {}
): RoommateListResponse {
  const q = normalizeRoommateQueryParams(params);
  if (q.scenario === 'NO_PROFILE') {
    return {
      items: [],
      page: 1,
      limit: q.limit,
      total: 0,
      myProfile: { ...baseProfile, hasProfile: false, isMatchingEnabled: false },
    };
  }
  if (q.scenario === 'MATCHING_DISABLED') {
    return {
      items: [],
      page: 1,
      limit: q.limit,
      total: 0,
      myProfile: { ...baseProfile, hasProfile: true, isMatchingEnabled: false },
    };
  }
  if (q.scenario === 'EMPTY_RESULTS' || !baseProfile.hasProfile || !baseProfile.isMatchingEnabled) {
    return { items: [], page: 1, limit: q.limit, total: 0, myProfile: { ...baseProfile } };
  }

  const keyword = q.search.toLowerCase();
  const filtered = candidates.filter((item) => {
    if (item.gender !== q.gender) return false;
    if (item.monthlyBudgetVnd > q.maxBudget) return false;
    if (q.area !== 'ALL' && item.areaKey !== q.area) return false;
    if (!q.lifestyles.every((tag) => item.lifestyles.includes(tag))) return false;
    if (!keyword) return true;
    const haystack = [
      item.displayName,
      item.code,
      item.university,
      item.hometown,
      item.districtLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(keyword);
  });

  const sorted = [...filtered].sort((a, b) => compareRoommateCandidates(a, b, q.sort));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / q.limit));
  const safePage = Math.min(q.page, totalPages);
  const start = (safePage - 1) * q.limit;

  return {
    items: sorted.slice(start, start + q.limit),
    page: safePage,
    limit: q.limit,
    total,
    myProfile: { ...baseProfile },
  };
}

/** Resolves the active UI view state from a normalized `RoommateListResponse`. */
export function resolveRoommateViewState(response: RoommateListResponse): RoommateViewState {
  if (!response.myProfile.hasProfile) return 'NO_PROFILE';
  if (!response.myProfile.isMatchingEnabled) return 'MATCHING_DISABLED';
  if (response.items.length === 0 && response.total === 0) return 'EMPTY_RESULTS';
  return 'HAS_CANDIDATES';
}

/** Checks order-independently whether two filter objects are identical. */
export function areRoommateFiltersEqual(
  a: RoommateFilterValues,
  b: RoommateFilterValues
): boolean {
  if (a.gender !== b.gender || a.maxBudget !== b.maxBudget || a.area !== b.area) {
    return false;
  }
  if (a.lifestyles.length !== b.lifestyles.length) return false;
  const setB = new Set(b.lifestyles);
  return a.lifestyles.every((tag) => setB.has(tag));
}

/** Formats 1-based item range, total pages, and clamped page index for pagination labels. */
export function formatRoommatePaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number; safePage: number } {
  const safeLimit =
    Number.isFinite(limit) && limit >= 1
      ? Math.min(Math.floor(limit), MAX_ROOMMATES_PAGE_SIZE)
      : ROOMMATES_PAGE_SIZE;
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safePage = Math.min(Math.max(1, Math.floor(page || 1)), totalPages);

  if (safeTotal === 0) {
    return { start: 0, end: 0, totalPages: 1, safePage: 1 };
  }
  return {
    start: (safePage - 1) * safeLimit + 1,
    end: Math.min(safePage * safeLimit, safeTotal),
    totalPages,
    safePage,
  };
}

/** Builds condensed pagination button entries with ellipsis markers. */
export function buildRoommatePaginationItems(
  currentPage: number,
  totalPages: number
): RoommatePaginationEntry[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      kind: 'page' as const,
      page: idx + 1,
    }));
  }

  const entries: RoommatePaginationEntry[] = [{ kind: 'page', page: 1 }];
  const windowStart = Math.max(2, safeCurrent - 1);
  const windowEnd = Math.min(safeTotal - 1, safeCurrent + 1);
  if (windowStart > 2) entries.push({ kind: 'ellipsis', key: 'left' });
  for (let p = windowStart; p <= windowEnd; p += 1) {
    entries.push({ kind: 'page', page: p });
  }
  if (windowEnd < safeTotal - 1) entries.push({ kind: 'ellipsis', key: 'right' });
  entries.push({ kind: 'page', page: safeTotal });
  return entries;
}
