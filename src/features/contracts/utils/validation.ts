import type {
  ContractDepositSummaryMode,
  ContractFilterStatus,
  ContractListItem,
  ContractListQueryParams,
  ContractListResponse,
  ContractPaginationItem,
  ContractStatus,
} from '../types';

/** Single source of truth for page size; re-exported from `../constants`. */
export const CONTRACTS_PAGE_SIZE = 6;

const VALID_FILTER_STATUSES: ReadonlySet<string> = new Set<ContractFilterStatus>([
  'ALL',
  'ACTIVE',
  'DEPOSIT_CONFIRMED',
  'AWAITING_DEPOSIT',
  'PENDING_TENANT_CONFIRMATION',
  'DRAFT',
  'EXPIRED',
  'LIQUIDATING',
  'TERMINATED',
  'RENEWED',
  'CANCELLED',
]);

export function isValidContractStatusFilter(value: unknown): value is ContractFilterStatus {
  return typeof value === 'string' && VALID_FILTER_STATUSES.has(value);
}

export function normalizeContractSearch(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 100);
}

export function requiresContractTenantReview(
  contract: Pick<ContractListItem, 'viewerRole' | 'status' | 'requiresTenantReview'>
): boolean {
  return (
    contract.viewerRole === 'PRIMARY_TENANT' &&
    (contract.status === 'PENDING_TENANT_CONFIRMATION' || Boolean(contract.requiresTenantReview))
  );
}

/**
 * Grouped filters (mock only). The real `GET /contracts?status=` (BE-P3-06) must apply the
 * same grouping: DEPOSIT_CONFIRMED + AWAITING_DEPOSIT, PENDING_TENANT_CONFIRMATION + DRAFT,
 * TERMINATED + LIQUIDATING + RENEWED.
 */
export function matchesContractStatusFilter(
  contractStatus: ContractStatus,
  filter: ContractFilterStatus = 'ALL'
): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'DEPOSIT_CONFIRMED') {
    return contractStatus === 'DEPOSIT_CONFIRMED' || contractStatus === 'AWAITING_DEPOSIT';
  }
  if (filter === 'PENDING_TENANT_CONFIRMATION') {
    return contractStatus === 'PENDING_TENANT_CONFIRMATION' || contractStatus === 'DRAFT';
  }
  if (filter === 'TERMINATED') {
    return (
      contractStatus === 'TERMINATED' ||
      contractStatus === 'LIQUIDATING' ||
      contractStatus === 'RENEWED'
    );
  }
  return contractStatus === filter;
}

export function filterAndPaginateContracts(
  contracts: ContractListItem[],
  params: ContractListQueryParams = {}
): ContractListResponse {
  const safeLimit =
    typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0
      ? Math.floor(params.limit)
      : CONTRACTS_PAGE_SIZE;
  const requestedPage =
    typeof params.page === 'number' && Number.isFinite(params.page) && params.page > 0
      ? Math.floor(params.page)
      : 1;
  const safeStatus: ContractFilterStatus = isValidContractStatusFilter(params.status)
    ? params.status
    : 'ALL';
  const normalizedKeyword = normalizeContractSearch(params.search || '').toLowerCase();

  const filtered = contracts.filter((item) => {
    if (!matchesContractStatusFilter(item.status, safeStatus)) {
      return false;
    }
    if (!normalizedKeyword) {
      return true;
    }
    return (
      item.contractCode.toLowerCase().includes(normalizedKeyword) ||
      item.roomTitle.toLowerCase().includes(normalizedKeyword) ||
      item.address.toLowerCase().includes(normalizedKeyword) ||
      item.landlordName.toLowerCase().includes(normalizedKeyword)
    );
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(requestedPage, totalPages);
  const offset = (safePage - 1) * safeLimit;

  return {
    items: filtered.slice(offset, offset + safeLimit),
    page: safePage,
    limit: safeLimit,
    total,
  };
}

export function formatPaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number } {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : CONTRACTS_PAGE_SIZE;
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  if (safeTotal === 0) {
    return { start: 0, end: 0, totalPages: 1 };
  }
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safePage = Math.min(Math.max(1, Math.floor(page || 1)), totalPages);
  const start = (safePage - 1) * safeLimit + 1;
  const end = Math.min(safePage * safeLimit, safeTotal);
  return { start, end, totalPages };
}

/**
 * Builds a compact page list: always first/last page, a window of `siblings` around the
 * current page, and ellipses for gaps (e.g. 1 … 4 5 6 … 20).
 */
export function buildPaginationItems(
  page: number,
  totalPages: number,
  siblings = 1
): ContractPaginationItem[] {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 1;
  const safePage = Math.min(Math.max(1, Math.floor(page || 1)), safeTotal);
  const safeSiblings = Number.isFinite(siblings) && siblings >= 0 ? Math.floor(siblings) : 1;

  // first + last + current + 2*siblings + 2 ellipsis slots
  if (safeTotal <= safeSiblings * 2 + 5) {
    return Array.from({ length: safeTotal }, (_, i) => ({ kind: 'page', page: i + 1 }));
  }

  const start = Math.max(2, safePage - safeSiblings);
  const end = Math.min(safeTotal - 1, safePage + safeSiblings);
  const items: ContractPaginationItem[] = [{ kind: 'page', page: 1 }];
  if (start > 2) items.push({ kind: 'ellipsis', key: 'start' });
  for (let p = start; p <= end; p++) items.push({ kind: 'page', page: p });
  if (end < safeTotal - 1) items.push({ kind: 'ellipsis', key: 'end' });
  items.push({ kind: 'page', page: safeTotal });
  return items;
}

export function resolveContractDepositMode(
  contract: ContractListItem
): ContractDepositSummaryMode {
  if (contract.depositSummaryMode) return contract.depositSummaryMode;
  if (contract.viewerRole === 'CO_RESIDENT') {
    return contract.status === 'TERMINATED' ? 'SETTLED_NOTE' : 'CO_RESIDENT_NOTE';
  }
  if (contract.status === 'ACTIVE') return 'PRESERVED_ACTIVE';
  if (contract.status === 'DEPOSIT_CONFIRMED' || contract.status === 'AWAITING_DEPOSIT') {
    return 'PRESERVED_PENDING_SIGN';
  }
  if (contract.status === 'PENDING_TENANT_CONFIRMATION' || contract.status === 'DRAFT') {
    return 'EXPECTED_CONFIRMATION';
  }
  if (contract.status === 'CANCELLED') return 'REFUNDED_CANCELLED_NOTE';
  return 'SETTLED_NOTE';
}
