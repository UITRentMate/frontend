import type {
  PaymentHistoryFilterParams,
  PaymentHistoryFilterStatus,
  PaymentHistoryFilteredResult,
  PaymentHistoryRecord,
  PaymentHistorySummary,
} from '../types';

export const PAYMENT_HISTORY_PAGE_SIZE = 10;

const VALID_STATUS_FILTERS: ReadonlySet<string> = new Set([
  'ALL',
  'PENDING',
  'CONFIRMED',
  'REJECTED',
]);

export function isValidPaymentHistoryStatusFilter(
  value: string
): value is PaymentHistoryFilterStatus {
  return VALID_STATUS_FILTERS.has(value);
}

export function normalizePaymentHistorySearch(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function formatPeriodShortLabel(billingMonth: string): string {
  const trimmed = billingMonth.trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(trimmed)) {
    return trimmed || 'Đang cập nhật';
  }
  const [year, month] = trimmed.split('-');
  return `Kỳ ${month}/${year}`;
}

export function parseSubmittedAtParts(submittedAt: string): {
  date: string;
  time: string;
  sortKey: string;
} {
  const trimmed = submittedAt.trim();
  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/.exec(trimmed);
  if (dmyMatch) {
    const [, day, month, year, hour = '00', minute = '00'] = dmyMatch;
    return {
      date: `${day}/${month}/${year}`,
      time: `${hour}:${minute}`,
      sortKey: `${year}-${month}-${day}T${hour}:${minute}`,
    };
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/.exec(trimmed);
  if (isoMatch) {
    const [, year, month, day, hour = '00', minute = '00'] = isoMatch;
    return {
      date: `${day}/${month}/${year}`,
      time: `${hour}:${minute}`,
      sortKey: `${year}-${month}-${day}T${hour}:${minute}`,
    };
  }

  return {
    date: trimmed || 'Đang cập nhật',
    time: '--:--',
    sortKey: '0000-00-00T00:00',
  };
}

export function getEffectiveTransactionAmount(
  record: Pick<PaymentHistoryRecord, 'amountReported' | 'confirmedAmount'>
): number {
  if (
    typeof record.confirmedAmount === 'number' &&
    Number.isFinite(record.confirmedAmount) &&
    record.confirmedAmount >= 0
  ) {
    return record.confirmedAmount;
  }

  if (Number.isFinite(record.amountReported) && record.amountReported >= 0) {
    return record.amountReported;
  }

  return 0;
}

export function calculatePaymentHistorySummary(
  records: readonly Pick<
    PaymentHistoryRecord,
    'status' | 'amountReported' | 'confirmedAmount'
  >[]
): PaymentHistorySummary {
  let confirmedAmount = 0;
  let pendingAmount = 0;

  for (const record of records) {
    if (record.status === 'CONFIRMED') {
      confirmedAmount += getEffectiveTransactionAmount(record);
    } else if (record.status === 'PENDING') {
      const safePending =
        Number.isFinite(record.amountReported) && record.amountReported > 0
          ? record.amountReported
          : 0;
      pendingAmount += safePending;
    }
  }

  return {
    totalRecords: records.length,
    confirmedAmount,
    pendingAmount,
  };
}

export function extractAvailablePaymentPeriods(
  records: readonly Pick<PaymentHistoryRecord, 'billingMonth'>[]
): string[] {
  const unique = new Set<string>();
  for (const record of records) {
    const month = record.billingMonth.trim();
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      unique.add(month);
    }
  }
  return Array.from(unique).sort((a, b) => b.localeCompare(a));
}

export function filterAndPaginatePaymentHistory(
  records: readonly PaymentHistoryRecord[],
  params: PaymentHistoryFilterParams = {}
): PaymentHistoryFilteredResult {
  const normalizedSearch = normalizePaymentHistorySearch(params.search || '').toLowerCase();
  const targetPeriod = params.billingMonth?.trim() || 'ALL';
  const targetStatus =
    params.status && isValidPaymentHistoryStatusFilter(params.status) ? params.status : 'ALL';
  const safeLimit =
    typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0
      ? Math.floor(params.limit)
      : PAYMENT_HISTORY_PAGE_SIZE;

  const sorted = [...records].sort((a, b) =>
    b.submittedSortKey.localeCompare(a.submittedSortKey)
  );

  const filtered = sorted.filter((record) => {
    if (targetPeriod !== 'ALL' && record.billingMonth !== targetPeriod) {
      return false;
    }

    if (targetStatus !== 'ALL' && record.status !== targetStatus) {
      return false;
    }

    if (normalizedSearch) {
      const haystack = [
        record.invoiceCode,
        record.roomCode,
        record.contractCode,
        record.description,
        formatPeriodShortLabel(record.billingMonth),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / safeLimit));
  const requestedPage =
    typeof params.page === 'number' && Number.isFinite(params.page) && params.page >= 1
      ? Math.floor(params.page)
      : 1;
  const safePage = Math.min(requestedPage, totalPages);
  const startIndex = (safePage - 1) * safeLimit;

  return {
    items: filtered.slice(startIndex, startIndex + safeLimit),
    totalFiltered,
    page: safePage,
    limit: safeLimit,
  };
}
