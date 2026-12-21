import type {
  AddSurchargeInput,
  InvoiceFilterInput,
  InvoiceTabFilter,
  LandlordPeriodicInvoice,
  MeterFloorTab,
  MeterReadingGuardStatus,
  RecordPartialPaymentInput,
  RoomMeterReadingRow,
} from '../types';

export function shouldRetryUtilitiesQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  const statusCode =
    typeof error === 'object' && error !== null
      ? ((error as { statusCode?: number; response?: { status?: number } }).statusCode ??
        (error as { response?: { status?: number } }).response?.status)
      : undefined;

  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return true;
}

export function formatVnd(amountVnd: number): string {
  const abs = Math.abs(Math.round(amountVnd)).toLocaleString('vi-VN');
  return amountVnd < 0 ? `-${abs} đ` : `${abs} đ`;
}

export function formatCompactK(amountVnd: number): string {
  const k = Math.round(amountVnd / 100) / 10;
  return `${k.toLocaleString('vi-VN')}k`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc tệp ảnh đã chọn.'));
      }
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh đã chọn.'));
    reader.readAsDataURL(file);
  });
}

export function calculateMeterRowMetrics(row: RoomMeterReadingRow): {
  electricUsedKwh: number;
  electricCostVnd: number;
  waterUsedM3: number | null;
  waterCostVnd: number;
  guardStatus: MeterReadingGuardStatus;
  guardMessage: string;
} {
  if (row.electricNew === null || Number.isNaN(row.electricNew)) {
    return {
      electricUsedKwh: 0,
      electricCostVnd: 0,
      waterUsedM3: row.waterMode === 'metered' ? 0 : null,
      waterCostVnd:
        row.waterMode === 'fixed_per_person' ? row.occupantsCount * row.waterPerPersonVnd : 0,
      guardStatus: 'pending_entry',
      guardMessage: 'Chờ nhập số',
    };
  }

  if (row.electricNew < row.electricOld) {
    return {
      electricUsedKwh: 0,
      electricCostVnd: 0,
      waterUsedM3: row.waterMode === 'metered' ? 0 : null,
      waterCostVnd:
        row.waterMode === 'fixed_per_person' ? row.occupantsCount * row.waterPerPersonVnd : 0,
      guardStatus: 'invalid_guard',
      guardMessage: 'Mới < Cũ (Không hợp lệ)',
    };
  }

  let waterUsedM3: number | null = null;
  let waterCostVnd = row.occupantsCount * row.waterPerPersonVnd;
  if (row.waterMode === 'metered') {
    const wOld = row.waterOld ?? 0;
    if (row.waterNew === null || Number.isNaN(row.waterNew)) {
      return {
        electricUsedKwh: row.electricNew - row.electricOld,
        electricCostVnd: (row.electricNew - row.electricOld) * row.electricRateVnd,
        waterUsedM3: 0,
        waterCostVnd: 0,
        guardStatus: 'pending_entry',
        guardMessage: 'Chờ nhập số nước',
      };
    }
    if (row.waterNew < wOld) {
      return {
        electricUsedKwh: row.electricNew - row.electricOld,
        electricCostVnd: (row.electricNew - row.electricOld) * row.electricRateVnd,
        waterUsedM3: 0,
        waterCostVnd: 0,
        guardStatus: 'invalid_guard',
        guardMessage: 'Nước Mới < Cũ',
      };
    }
    waterUsedM3 = row.waterNew - wOld;
    waterCostVnd = waterUsedM3 * row.waterRateVnd;
  }

  const electricUsedKwh = row.electricNew - row.electricOld;
  const electricCostVnd = electricUsedKwh * row.electricRateVnd;
  const isSpike =
    row.electricAvgConsumptionKwh > 0 && electricUsedKwh > row.electricAvgConsumptionKwh * 2;

  return {
    electricUsedKwh,
    electricCostVnd,
    waterUsedM3,
    waterCostVnd,
    guardStatus: isSpike ? 'spike_warning' : 'valid',
    guardMessage: isSpike ? 'Tăng đột biến (>200%)' : 'Hợp lệ',
  };
}

export function computeMeterBatchMetrics(readings: RoomMeterReadingRow[]): {
  totalRooms: number;
  validOrSpikeCount: number;
  invalidGuardCount: number;
  pendingEntryCount: number;
  spikeWarningCount: number;
  totalElectricKwh: number;
  totalWaterM3: number;
  totalFixedWaterPeople: number;
} {
  let validOrSpikeCount = 0;
  let invalidGuardCount = 0;
  let pendingEntryCount = 0;
  let spikeWarningCount = 0;
  let totalElectricKwh = 0;
  let totalWaterM3 = 0;
  let totalFixedWaterPeople = 0;

  for (const row of readings) {
    const metrics = calculateMeterRowMetrics(row);
    if (row.waterMode === 'fixed_per_person') {
      totalFixedWaterPeople += row.occupantsCount;
    }

    if (metrics.guardStatus === 'invalid_guard') {
      invalidGuardCount += 1;
    } else if (metrics.guardStatus === 'pending_entry') {
      pendingEntryCount += 1;
    } else {
      validOrSpikeCount += 1;
      totalElectricKwh += metrics.electricUsedKwh;
      if (metrics.waterUsedM3 !== null) {
        totalWaterM3 += metrics.waterUsedM3;
      }
      if (metrics.guardStatus === 'spike_warning') {
        spikeWarningCount += 1;
      }
    }
  }

  return {
    totalRooms: readings.length,
    validOrSpikeCount,
    invalidGuardCount,
    pendingEntryCount,
    spikeWarningCount,
    totalElectricKwh,
    totalWaterM3,
    totalFixedWaterPeople,
  };
}

export function validateMeterBatchReady(readings: RoomMeterReadingRow[]): string | null {
  const stats = computeMeterBatchMetrics(readings);
  if (stats.pendingEntryCount > 0 || stats.invalidGuardCount > 0) {
    return `Còn ${stats.pendingEntryCount} phòng chưa nhập và ${stats.invalidGuardCount} phòng lỗi số liệu cần sửa trước khi chốt toàn bộ.`;
  }
  return null;
}

export function filterMeterRows(
  readings: RoomMeterReadingRow[],
  floorTab: MeterFloorTab,
  searchQuery: string,
  onlyIncomplete: boolean,
): RoomMeterReadingRow[] {
  const normalized = searchQuery.trim().toLowerCase();

  return readings.filter((row) => {
    if (floorTab !== 'all' && String(row.floorNumber) !== floorTab) {
      return false;
    }
    if (onlyIncomplete) {
      const status = calculateMeterRowMetrics(row).guardStatus;
      if (status !== 'invalid_guard' && status !== 'pending_entry') {
        return false;
      }
    }
    if (!normalized) {
      return true;
    }
    const haystack = `${row.roomCode} ${row.roomCode.replace('.', '')} ${row.tenantName}`.toLowerCase();
    return haystack.includes(normalized);
  });
}

export function matchesInvoiceTab(
  invoice: LandlordPeriodicInvoice,
  tab: InvoiceTabFilter,
): boolean {
  if (tab === 'all') {
    return true;
  }
  if (tab === 'unpaid') {
    return invoice.status === 'unpaid' || invoice.status === 'partial';
  }
  return invoice.status === tab;
}

export function getInvoiceTabCounts(
  invoices: LandlordPeriodicInvoice[],
  periodFilter: string,
): Record<InvoiceTabFilter, number> {
  const scoped =
    periodFilter === 'all'
      ? invoices
      : invoices.filter((item) => item.billingPeriod === periodFilter);

  return {
    all: scoped.length,
    pending_approval: scoped.filter((item) => item.status === 'pending_approval').length,
    unpaid: scoped.filter((item) => item.status === 'unpaid' || item.status === 'partial').length,
    paid: scoped.filter((item) => item.status === 'paid').length,
    overdue: scoped.filter((item) => item.status === 'overdue').length,
  };
}

export function filterInvoices(
  invoices: LandlordPeriodicInvoice[],
  filters: InvoiceFilterInput,
): LandlordPeriodicInvoice[] {
  const normalized = filters.searchQuery.trim().toLowerCase();

  return invoices.filter((invoice) => {
    if (filters.periodFilter !== 'all' && invoice.billingPeriod !== filters.periodFilter) {
      return false;
    }
    if (!matchesInvoiceTab(invoice, filters.activeTab)) {
      return false;
    }
    if (filters.floorFilter !== 'all' && String(invoice.floorNumber) !== filters.floorFilter) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const haystack = [
      invoice.invoiceCode,
      invoice.roomCode,
      invoice.roomCode.replace('.', ''),
      invoice.tenantName,
      invoice.tenantPhone,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function paginateList<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  items: T[];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const offset = (currentPage - 1) * safeSize;
  const sliced = items.slice(offset, offset + safeSize);

  return {
    items: sliced,
    currentPage,
    totalPages,
    startIndex: items.length === 0 ? 0 : offset + 1,
    endIndex: Math.min(items.length, offset + sliced.length),
  };
}

export function validateSurchargeInput(input: AddSurchargeInput): string | null {
  if (!input.roomCode.trim()) {
    return 'Vui lòng chọn phòng áp dụng khoản điều chỉnh.';
  }
  if (!input.title.trim()) {
    return 'Vui lòng nhập tên khoản phụ phí / giảm trừ.';
  }
  if (input.amountVnd <= 0) {
    return 'Số tiền điều chỉnh phải lớn hơn 0 đ.';
  }
  return null;
}

export function validatePartialPaymentInput(
  input: RecordPartialPaymentInput,
  totalAmountVnd: number,
): string | null {
  if (input.amountVnd <= 0) {
    return 'Số tiền ghi nhận thanh toán phải lớn hơn 0 đ.';
  }
  if (input.amountVnd >= totalAmountVnd) {
    return 'Số tiền thanh toán một phần phải nhỏ hơn tổng hóa đơn (nếu đủ, hãy bấm Duyệt đã thu đủ).';
  }
  return null;
}
