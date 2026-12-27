import { MAX_EVIDENCE_PHOTOS_REQUIRED } from '../constants';
import type {
  BadDebtLiquidationCase,
  DebtLedgerRecord,
  DebtLedgerSummary,
  DebtSortOption,
  DebtTabFilter,
  LiquidateBadDebtInput,
  RecordDebtPaymentInput,
  WaivePenaltyInput,
} from '../types';

export function shouldRetryDebtQuery(failureCount: number, error: unknown): boolean {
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
  const rounded = Math.round(amountVnd);
  const abs = Math.abs(rounded).toLocaleString('vi-VN');
  return rounded < 0 ? `-${abs} đ` : `${abs} đ`;
}

export function formatSignedVnd(amountVnd: number): string {
  const rounded = Math.round(amountVnd);
  const abs = Math.abs(rounded).toLocaleString('vi-VN');
  if (rounded > 0) {
    return `+${abs} đ`;
  }
  if (rounded < 0) {
    return `-${abs} đ`;
  }
  return '0 đ';
}

export function formatPercent(part: number, total: number, digits = 0): number {
  if (total <= 0) {
    return 0;
  }
  const raw = Math.min(100, Math.max(0, (part / total) * 100));
  const factor = 10 ** digits;
  return Math.round(raw * factor) / factor;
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

export function isActiveDebtRecord(record: DebtLedgerRecord): boolean {
  return record.status !== 'settled' && record.status !== 'liquidated' && record.totalDueVnd > 0;
}

export function getDebtTabCounts(records: DebtLedgerRecord[]): Record<DebtTabFilter, number> {
  const active = records.filter(isActiveDebtRecord);
  return {
    all: records.length,
    overdue_light: active.filter((item) => item.status === 'overdue').length,
    bad_debt: active.filter((item) => item.status === 'bad_debt').length,
    partial: active.filter((item) => item.status === 'partial').length,
  };
}

export function filterAndSortDebtRecords(
  records: DebtLedgerRecord[],
  activeTab: DebtTabFilter,
  searchQuery: string,
  sortBy: DebtSortOption,
): DebtLedgerRecord[] {
  const query = searchQuery.trim().toLocaleLowerCase('vi');

  const filtered = records.filter((item) => {
    if (activeTab === 'overdue_light' && item.status !== 'overdue') {
      return false;
    }
    if (activeTab === 'bad_debt' && item.status !== 'bad_debt') {
      return false;
    }
    if (activeTab === 'partial' && item.status !== 'partial') {
      return false;
    }
    if (!query) {
      return true;
    }

    const haystack = [
      item.roomCode,
      item.tenantName,
      item.tenantPhone,
      item.invoiceCode,
      item.contractCode,
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'overdue_desc') {
      if (b.overdueDays !== a.overdueDays) {
        return b.overdueDays - a.overdueDays;
      }
      return b.totalDueVnd - a.totalDueVnd;
    }
    if (sortBy === 'room_asc') {
      return a.roomCode.localeCompare(b.roomCode, 'vi');
    }
    // Default: debt_desc (active debts first, highest totalDueVnd first)
    if (b.totalDueVnd !== a.totalDueVnd) {
      return b.totalDueVnd - a.totalDueVnd;
    }
    return b.overdueDays - a.overdueDays;
  });
}

export function recomputeDebtSummary(
  records: DebtLedgerRecord[],
  occupiedRoomsCount = 19,
): DebtLedgerSummary {
  const active = records.filter(isActiveDebtRecord);

  const totalOutstandingVnd = active.reduce((sum, item) => sum + item.totalDueVnd, 0);
  const totalPrincipalRemainingVnd = active.reduce(
    (sum, item) => sum + item.principalRemainingVnd,
    0,
  );
  const totalLatePenaltyVnd = active.reduce((sum, item) => sum + item.latePenaltyVnd, 0);

  return {
    totalOutstandingVnd,
    totalPrincipalRemainingVnd,
    totalLatePenaltyVnd,
    overdueLightCount: active.filter((item) => item.status === 'overdue').length,
    badDebtCount: active.filter((item) => item.status === 'bad_debt').length,
    partialCount: active.filter((item) => item.status === 'partial').length,
    settledCount: records.filter((item) => item.status === 'settled').length,
    liquidatedCount: records.filter((item) => item.status === 'liquidated').length,
    occupiedRoomsCount,
    delayedRoomsCount: active.length,
  };
}

export function calculateLiquidationSettlement(
  record: DebtLedgerRecord,
  liquidationCase: BadDebtLiquidationCase,
  customCleaningFeeVnd?: number,
): {
  depositHeldVnd: number;
  principalDebtVnd: number;
  latePenaltyVnd: number;
  cleaningFeeVnd: number;
  totalDeductionsVnd: number;
  netBalanceVnd: number;
  remainingDepositVnd: number;
  outstandingBadDebtVnd: number;
} {
  const cleaningFeeVnd = Math.max(0, customCleaningFeeVnd ?? liquidationCase.cleaningFeeVnd);
  const principalDebtVnd = record.principalRemainingVnd;
  const latePenaltyVnd = record.latePenaltyVnd;
  const totalDeductionsVnd = principalDebtVnd + latePenaltyVnd + cleaningFeeVnd;
  const netBalanceVnd = liquidationCase.depositHeldVnd - totalDeductionsVnd;

  return {
    depositHeldVnd: liquidationCase.depositHeldVnd,
    principalDebtVnd,
    latePenaltyVnd,
    cleaningFeeVnd,
    totalDeductionsVnd,
    netBalanceVnd,
    remainingDepositVnd: Math.max(0, netBalanceVnd),
    outstandingBadDebtVnd: netBalanceVnd < 0 ? Math.abs(netBalanceVnd) : 0,
  };
}

export function validateRecordDebtPayment(
  input: RecordDebtPaymentInput,
  record: DebtLedgerRecord,
): string | null {
  if (!Number.isFinite(input.amountVnd) || input.amountVnd <= 0) {
    return 'Số tiền thu phải lớn hơn 0 đ.';
  }
  if (input.amountVnd > record.totalDueVnd) {
    return `Số tiền thu không được vượt quá tổng nợ cần thu (${formatVnd(record.totalDueVnd)}).`;
  }
  if (!input.paidDate.trim()) {
    return 'Vui lòng chọn ngày ghi nhận giao dịch.';
  }
  if (input.method === 'bank_transfer' && input.note.trim().length < 4) {
    return 'Vui lòng nhập ghi chú / mã tham chiếu cho giao dịch chuyển khoản.';
  }
  return null;
}

export function validateWaivePenalty(
  input: WaivePenaltyInput,
  record: DebtLedgerRecord,
): string | null {
  if (!Number.isFinite(input.waiveAmountVnd) || input.waiveAmountVnd <= 0) {
    return 'Số tiền miễn giảm phạt phải lớn hơn 0 đ.';
  }
  if (input.waiveAmountVnd > record.latePenaltyVnd) {
    return `Không thể giảm vượt quá số tiền phạt hiện có (${formatVnd(record.latePenaltyVnd)}).`;
  }
  if (input.reason.trim().length < 6) {
    return 'Vui lòng nhập lý do miễn/giảm phạt tối thiểu 6 ký tự.';
  }
  return null;
}

export function validateLiquidationExecution(
  input: LiquidateBadDebtInput,
  liquidationCase?: BadDebtLiquidationCase,
): string | null {
  if (!liquidationCase) {
    return 'Hồ sơ này chưa đủ điều kiện đơn phương thanh lý.';
  }
  if (liquidationCase.isExecuted) {
    return 'Hợp đồng này đã được thanh lý và mở trống phòng trước đó.';
  }
  if (liquidationCase.evidencePhotos.length < MAX_EVIDENCE_PHOTOS_REQUIRED) {
    return `Cần tối thiểu ${MAX_EVIDENCE_PHOTOS_REQUIRED} ảnh hiện trường bắt buộc trước khi thanh lý.`;
  }
  if (!input.confirmedNotice || !input.confirmedLiability) {
    return 'Vui lòng tích đủ 02 cam kết của Chủ trọ trước khi xác nhận thanh lý.';
  }
  return null;
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function buildDebtLedgerCsv(records: DebtLedgerRecord[]): string {
  const header = [
    'Phòng',
    'Khách thuê',
    'Số điện thoại',
    'Mã hóa đơn',
    'Kỳ thanh toán',
    'Nợ gốc (VND)',
    'Ngày trễ hạn',
    'Phạt quá hạn (VND)',
    'Tổng nợ cần thu (VND)',
    'Trạng thái',
  ];

  const rows = records.map((row) => [
    row.roomCode,
    row.tenantName,
    row.tenantPhone,
    row.invoiceCode,
    row.billingPeriod,
    row.principalRemainingVnd,
    row.overdueDays,
    row.latePenaltyVnd,
    row.totalDueVnd,
    row.status,
  ]);

  return [header, ...rows]
    .map((cells) => cells.map(escapeCsvCell).join(','))
    .join('\r\n');
}
