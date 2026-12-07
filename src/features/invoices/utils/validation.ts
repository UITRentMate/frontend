import type {
  InvoiceContractFilterOption,
  InvoiceFilterStatus,
  InvoiceListItem,
  InvoiceListQueryParams,
  InvoiceListResponse,
  InvoicePaginationEntry,
  InvoiceStatus,
} from '../types';

export const INVOICES_PAGE_SIZE = 4;

const VALID_INVOICE_STATUSES: ReadonlySet<string> = new Set<InvoiceFilterStatus>([
  'ALL',
  'OVERDUE',
  'PARTIALLY_PAID',
  'ISSUED',
  'PAID',
]);

export function isValidInvoiceStatusFilter(value: string): value is InvoiceFilterStatus {
  return VALID_INVOICE_STATUSES.has(value);
}

export function normalizeInvoiceSearch(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

export function isValidBillingMonth(month: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month.trim());
}

export function formatBillingMonthLabel(billingMonth: string): string {
  const trimmed = billingMonth.trim();
  if (!isValidBillingMonth(trimmed)) {
    return trimmed || 'Đang cập nhật';
  }
  const [year, month] = trimmed.split('-');
  return `Tháng ${month}/${year}`;
}

export function calculatePayableTotal(totalAmount: number, lateFee: number): number {
  const safeBase = Number.isFinite(totalAmount) && totalAmount > 0 ? totalAmount : 0;
  const safePenalty = Number.isFinite(lateFee) && lateFee > 0 ? lateFee : 0;
  return safeBase + safePenalty;
}

export function canPayInvoice(
  invoice: Pick<InvoiceListItem, 'viewerRole' | 'status' | 'remainingAmount'>
): boolean {
  if (invoice.viewerRole !== 'PRIMARY_TENANT') return false;
  if (!Number.isFinite(invoice.remainingAmount) || invoice.remainingAmount <= 0) return false;
  return (
    invoice.status === 'OVERDUE' ||
    invoice.status === 'PARTIALLY_PAID' ||
    invoice.status === 'ISSUED'
  );
}

export function getInvoicePayActionLabel(status: InvoiceStatus): string {
  return status === 'PARTIALLY_PAID' ? 'Thanh toán số dư' : 'Thanh toán';
}

export function formatInvoiceTimelineText(invoice: InvoiceListItem): string {
  const safeDueDate = invoice.dueDate?.trim() || 'Đang cập nhật';

  if (invoice.status === 'OVERDUE') {
    const days = Math.max(1, Math.floor(invoice.overdueDays || 1));
    return `Hạn thanh toán: ${safeDueDate} (Quá hạn ${days} ngày)`;
  }

  if (invoice.status === 'PARTIALLY_PAID') {
    const daysLeft = Math.max(0, Math.floor(invoice.daysUntilDue || 0));
    const duePart =
      daysLeft > 0 ? `Hạn thanh toán: ${safeDueDate} (Còn ${daysLeft} ngày)` : `Hạn thanh toán: ${safeDueDate}`;
    if (invoice.confirmedInstallments > 0 && invoice.lastConfirmedDate) {
      return `${duePart} • Đã xác nhận đợt ${invoice.confirmedInstallments} ngày ${invoice.lastConfirmedDate}`;
    }
    return duePart;
  }

  if (invoice.status === 'ISSUED') {
    const daysLeft = Math.max(0, Math.floor(invoice.daysUntilDue || 0));
    return daysLeft > 0
      ? `Hạn thanh toán: ${safeDueDate} (Còn ${daysLeft} ngày)`
      : `Hạn thanh toán: ${safeDueDate}`;
  }

  const completed = invoice.completedDate?.trim() || safeDueDate;
  return `Ngày hoàn tất: ${completed} • Đã đối soát đủ`;
}

export function extractInvoiceFilterCatalog(invoices: readonly InvoiceListItem[]): {
  availableContracts: InvoiceContractFilterOption[];
  availableBillingMonths: string[];
} {
  const contractMap = new Map<string, InvoiceContractFilterOption>();
  const monthSet = new Set<string>();

  for (const item of invoices) {
    if (!contractMap.has(item.contractId)) {
      contractMap.set(item.contractId, {
        contractId: item.contractId,
        contractCode: item.contractCode,
        roomId: item.roomId,
        roomLabel: `${item.roomShortLabel || item.roomTitle} (${item.contractCode})`,
      });
    }
    if (isValidBillingMonth(item.billingMonth)) {
      monthSet.add(item.billingMonth);
    }
  }

  const availableBillingMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  return {
    availableContracts: Array.from(contractMap.values()),
    availableBillingMonths,
  };
}

export function mergeInvoiceFilterCatalog(
  sources: readonly (
    | Pick<InvoiceListResponse, 'items' | 'availableContracts' | 'availableBillingMonths'>
    | null
    | undefined
  )[]
): {
  availableContracts: InvoiceContractFilterOption[];
  availableBillingMonths: string[];
} {
  const contractMap = new Map<string, InvoiceContractFilterOption>();
  const monthSet = new Set<string>();

  for (const source of sources) {
    if (!source) continue;

    for (const contract of source.availableContracts || []) {
      if (contract.contractId && !contractMap.has(contract.contractId)) {
        contractMap.set(contract.contractId, contract);
      }
    }

    for (const month of source.availableBillingMonths || []) {
      const trimmed = month.trim();
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(trimmed)) {
        monthSet.add(trimmed);
      }
    }

    const extracted = extractInvoiceFilterCatalog(source.items || []);
    for (const contract of extracted.availableContracts) {
      if (!contractMap.has(contract.contractId)) {
        contractMap.set(contract.contractId, contract);
      }
    }
    for (const month of extracted.availableBillingMonths) {
      monthSet.add(month);
    }
  }

  return {
    availableContracts: Array.from(contractMap.values()),
    availableBillingMonths: Array.from(monthSet).sort((a, b) => b.localeCompare(a)),
  };
}

export function filterAndPaginateInvoices(
  invoices: readonly InvoiceListItem[],
  params: InvoiceListQueryParams = {}
): InvoiceListResponse {
  const normalizedKeyword = normalizeInvoiceSearch(params.search || '').toLowerCase();
  const contractFilter = params.contractId?.trim() || 'ALL';
  const monthFilter = params.billingMonth?.trim() || 'ALL';
  const statusFilter =
    params.status && isValidInvoiceStatusFilter(params.status) ? params.status : 'ALL';

  const { availableContracts, availableBillingMonths } = extractInvoiceFilterCatalog(invoices);

  const filtered = invoices.filter((item) => {
    if (contractFilter !== 'ALL' && item.contractId !== contractFilter) {
      return false;
    }
    if (monthFilter !== 'ALL' && item.billingMonth !== monthFilter) {
      return false;
    }
    if (statusFilter !== 'ALL' && item.status !== statusFilter) {
      return false;
    }
    if (normalizedKeyword) {
      const searchable =
        `${item.invoiceCode} ${item.roomTitle} ${item.roomShortLabel || ''} ${item.contractCode}`.toLowerCase();
      if (!searchable.includes(normalizedKeyword)) {
        return false;
      }
    }
    return true;
  });

  const limit =
    params.limit && Number.isFinite(params.limit) && params.limit > 0
      ? Math.floor(params.limit)
      : INVOICES_PAGE_SIZE;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const requestedPage =
    params.page && Number.isFinite(params.page) && params.page > 0 ? Math.floor(params.page) : 1;
  const safePage = Math.min(requestedPage, totalPages);
  const startIndex = (safePage - 1) * limit;

  return {
    items: filtered.slice(startIndex, startIndex + limit),
    page: safePage,
    limit,
    total,
    availableContracts,
    availableBillingMonths,
  };
}

export function formatInvoicePaginationRange(
  page: number,
  limit: number,
  total: number
): { start: number; end: number; totalPages: number } {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : INVOICES_PAGE_SIZE;
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safePage = Math.min(Math.max(1, Math.floor(page || 1)), totalPages);

  if (safeTotal === 0) {
    return { start: 0, end: 0, totalPages: 1 };
  }

  const start = (safePage - 1) * safeLimit + 1;
  const end = Math.min(safePage * safeLimit, safeTotal);
  return { start, end, totalPages };
}

export function buildInvoicePaginationItems(
  currentPage: number,
  totalPages: number
): InvoicePaginationEntry[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      kind: 'page' as const,
      page: idx + 1,
    }));
  }

  const entries: InvoicePaginationEntry[] = [{ kind: 'page', page: 1 }];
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
