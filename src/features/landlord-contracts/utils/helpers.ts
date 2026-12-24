import type {
  ContractDurationFilter,
  ContractFilterInput,
  CreateOrUpdateContractInput,
  HandoverChecklistItem,
  HandoverContractInput,
  LandlordContractItem,
  LandlordContractTab,
  RenewalContractInput,
  RenewalTermOption,
  SettleDepositInput,
  SettlementDamageItem,
  UnilateralTerminateInput,
} from '../types';
import { MAX_RENEWAL_AGREEMENT_CHARS } from '../constants';

const VIETNAMESE_DIGITS = [
  'không',
  'một',
  'hai',
  'ba',
  'bốn',
  'năm',
  'sáu',
  'bảy',
  'tám',
  'chín',
];

const VIETNAMESE_SCALES = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ'];

function readThreeDigits(num: number, readZeroHundreds: boolean): string {
  const hundreds = Math.floor(num / 100);
  const tens = Math.floor((num % 100) / 10);
  const ones = num % 10;
  const parts: string[] = [];

  if (hundreds > 0 || readZeroHundreds) {
    parts.push(`${VIETNAMESE_DIGITS[hundreds]} trăm`);
  }

  if (tens === 0 && ones > 0 && parts.length > 0) {
    parts.push('lẻ');
  } else if (tens === 1) {
    parts.push('mười');
  } else if (tens > 1) {
    parts.push(`${VIETNAMESE_DIGITS[tens]} mươi`);
  }

  if (ones > 0) {
    if (tens > 1 && ones === 1) {
      parts.push('mốt');
    } else if (tens >= 1 && ones === 5) {
      parts.push('lăm');
    } else if (tens === 0 && ones === 5 && parts.length > 0) {
      parts.push('năm');
    } else {
      parts.push(VIETNAMESE_DIGITS[ones]);
    }
  }

  return parts.join(' ').trim();
}

export function numberToVietnameseWords(amountVnd: number): string {
  const rounded = Math.round(amountVnd);
  if (rounded === 0) {
    return 'Không đồng chẵn';
  }

  const isNegative = rounded < 0;
  let remaining = Math.abs(rounded);
  const groups: number[] = [];

  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const chunks: string[] = [];
  for (let i = groups.length - 1; i >= 0; i -= 1) {
    const groupValue = groups[i];
    if (groupValue === 0) {
      continue;
    }
    const readZeroHundreds = i < groups.length - 1;
    const text = readThreeDigits(groupValue, readZeroHundreds);
    const scale = VIETNAMESE_SCALES[i] || '';
    chunks.push(scale ? `${text} ${scale}` : text);
  }

  const joined = chunks.join(' ').replace(/\s+/g, ' ').trim();
  const suffix = isNegative ? 'đồng' : 'đồng chẵn';
  const raw = isNegative ? `âm ${joined} ${suffix}` : `${joined} ${suffix}`;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatVnd(amountVnd: number): string {
  const absFormatted = Math.abs(Math.round(amountVnd)).toLocaleString('vi-VN');
  if (amountVnd < 0) {
    return `-${absFormatted} đ`;
  }
  return `${absFormatted} đ`;
}

export function formatSignedVnd(amountVnd: number): string {
  const rounded = Math.round(amountVnd);
  if (rounded > 0) {
    return `+ ${rounded.toLocaleString('vi-VN')} đ`;
  }
  if (rounded < 0) {
    return `- ${Math.abs(rounded).toLocaleString('vi-VN')} đ`;
  }
  return '0 đ';
}

export function formatIsoToDisplayDate(dateIso: string): string {
  const parts = dateIso.split('-');
  if (parts.length !== 3) {
    return dateIso;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatIsoToShortDate(dateIso: string): string {
  const parts = dateIso.split('-');
  if (parts.length !== 3) {
    return dateIso;
  }
  return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
}

export function addDaysIso(dateIso: string, deltaDays: number): string {
  const [year, month, day] = dateIso.split('-').map(Number);
  if (!year || !month || !day) {
    return dateIso;
  }
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return date.toISOString().slice(0, 10);
}

export function addMonthsIso(dateIso: string, months: number): string {
  const [year, month, day] = dateIso.split('-').map(Number);
  if (!year || !month || !day) {
    return dateIso;
  }
  const target = new Date(Date.UTC(year, month - 1 + months, day));
  return target.toISOString().slice(0, 10);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const startMs = Date.parse(`${startIso}T00:00:00Z`);
  const endMs = Date.parse(`${endIso}T00:00:00Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return 0;
  }
  return Math.max(0, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
}

export function shouldRetryLandlordContractsQuery(failureCount: number, error: unknown): boolean {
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

export function calculateHandoverMetrics(params: {
  electricPrevReading: number;
  electricNewReading: number;
  waterPrevReading: number;
  waterNewReading: number;
  electricRateVnd: number;
  waterRateVnd: number;
  checklist: HandoverChecklistItem[];
}): {
  electricUsedKwh: number;
  electricCostVnd: number;
  waterUsedM3: number;
  waterCostVnd: number;
  repairTotalVnd: number;
  damagedItems: SettlementDamageItem[];
} {
  const electricUsedKwh = Math.max(0, params.electricNewReading - params.electricPrevReading);
  const waterUsedM3 = Math.max(0, params.waterNewReading - params.waterPrevReading);
  const electricCostVnd = electricUsedKwh * params.electricRateVnd;
  const waterCostVnd = waterUsedM3 * params.waterRateVnd;

  const damagedItems: SettlementDamageItem[] = params.checklist
    .filter((item) => item.status !== 'normal' && item.repairCostVnd > 0)
    .map((item) => ({
      id: item.id,
      label: item.damageSummary?.trim() || item.name,
      amountVnd: Math.max(0, Math.round(item.repairCostVnd)),
    }));

  const repairTotalVnd = damagedItems.reduce((sum, item) => sum + item.amountVnd, 0);

  return {
    electricUsedKwh,
    electricCostVnd,
    waterUsedM3,
    waterCostVnd,
    repairTotalVnd,
    damagedItems,
  };
}

export function calculateSettlementTotals(params: {
  originalDepositVnd: number;
  proRatedRentAmountVnd: number;
  finalElectricAmountVnd: number;
  finalWaterAmountVnd: number;
  fixedServiceAmountVnd: number;
  priorDebtAmountVnd: number;
  damageItems: SettlementDamageItem[];
}): {
  totalDeductionsVnd: number;
  netSettlementVnd: number;
  netSettlementWords: string;
  isRefundToTenant: boolean;
} {
  const damageSum = params.damageItems.reduce((sum, item) => sum + Math.max(0, item.amountVnd), 0);
  const totalDeductionsVnd =
    Math.max(0, params.proRatedRentAmountVnd) +
    Math.max(0, params.finalElectricAmountVnd) +
    Math.max(0, params.finalWaterAmountVnd) +
    Math.max(0, params.fixedServiceAmountVnd) +
    Math.max(0, params.priorDebtAmountVnd) +
    damageSum;

  const netSettlementVnd = params.originalDepositVnd - totalDeductionsVnd;
  return {
    totalDeductionsVnd,
    netSettlementVnd,
    netSettlementWords: numberToVietnameseWords(netSettlementVnd),
    isRefundToTenant: netSettlementVnd >= 0,
  };
}

export function calculateUnilateralTotals(
  depositVnd: number,
  debtAccumulatedVnd: number,
): {
  netBalanceVnd: number;
  netBalanceWords: string;
} {
  const netBalanceVnd = Math.round(depositVnd) - Math.round(debtAccumulatedVnd);
  return {
    netBalanceVnd,
    netBalanceWords: numberToVietnameseWords(netBalanceVnd),
  };
}

export function calculateRenewalDates(
  currentEndDateIso: string,
  termOption: RenewalTermOption,
  customEndDateIso: string,
): {
  newStartDateIso: string;
  newEndDateIso: string;
  durationDays: number;
} {
  const newStartDateIso = addDaysIso(currentEndDateIso, 1);
  let newEndDateIso = customEndDateIso || addMonthsIso(currentEndDateIso, 12);

  if (termOption === '6m') {
    newEndDateIso = addMonthsIso(currentEndDateIso, 6);
  } else if (termOption === '12m') {
    newEndDateIso = addMonthsIso(currentEndDateIso, 12);
  }

  return {
    newStartDateIso,
    newEndDateIso,
    durationDays: diffDaysIso(newStartDateIso, newEndDateIso),
  };
}

export function matchesContractTab(
  contract: LandlordContractItem,
  tab: LandlordContractTab,
): boolean {
  if (tab === 'all') {
    return true;
  }
  if (tab === 'active') {
    return contract.status === 'active';
  }
  if (tab === 'expiring_soon') {
    return contract.status === 'expiring_soon';
  }
  if (tab === 'handover_settling') {
    return contract.status === 'pending_handover' || contract.status === 'settling_deposit';
  }
  return contract.status === 'ended';
}

export function getContractTabCounts(
  contracts: LandlordContractItem[],
): Record<LandlordContractTab, number> {
  return {
    all: contracts.length,
    active: contracts.filter((item) => item.status === 'active').length,
    expiring_soon: contracts.filter((item) => item.status === 'expiring_soon').length,
    handover_settling: contracts.filter(
      (item) => item.status === 'pending_handover' || item.status === 'settling_deposit',
    ).length,
    ended: contracts.filter((item) => item.status === 'ended').length,
  };
}

export function matchesDurationFilter(
  durationMonths: number,
  durationFilter: ContractDurationFilter,
): boolean {
  if (durationFilter === 'all') {
    return true;
  }
  if (durationFilter === '6') {
    return durationMonths === 6;
  }
  if (durationFilter === '12') {
    return durationMonths === 12;
  }
  return durationMonths !== 6 && durationMonths !== 12;
}

export function filterLandlordContracts(
  contracts: LandlordContractItem[],
  filters: ContractFilterInput,
): LandlordContractItem[] {
  const normalizedSearch = filters.searchQuery.trim().toLowerCase();

  return contracts.filter((contract) => {
    if (!matchesContractTab(contract, filters.activeTab)) {
      return false;
    }

    if (!matchesDurationFilter(contract.durationMonths, filters.durationFilter)) {
      return false;
    }

    if (filters.floorFilter !== 'all' && String(contract.floorNumber) !== filters.floorFilter) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const haystack = [
      contract.contractCode,
      contract.roomCode,
      contract.roomCode.replace('.', ''),
      contract.tenant.name,
      contract.tenant.phone,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedSearch);
  });
}

export function paginateItems<T>(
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
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const offset = (currentPage - 1) * safePageSize;
  const sliced = items.slice(offset, offset + safePageSize);

  return {
    items: sliced,
    currentPage,
    totalPages,
    startIndex: items.length === 0 ? 0 : offset + 1,
    endIndex: Math.min(items.length, offset + sliced.length),
  };
}

export function validateHandoverInput(
  input: HandoverContractInput,
  prevElectric: number,
  prevWater: number,
): string | null {
  if (input.electricNewReading < prevElectric) {
    return `Chỉ số điện mới (${input.electricNewReading}) không được nhỏ hơn kỳ trước (${prevElectric}).`;
  }
  if (input.waterNewReading < prevWater) {
    return `Chỉ số nước mới (${input.waterNewReading}) không được nhỏ hơn kỳ trước (${prevWater}).`;
  }
  if (!input.electricPhotoUrl || !input.waterPhotoUrl) {
    return 'Vui lòng đính kèm đầy đủ ảnh chụp công tơ điện và đồng hồ nước.';
  }
  if (!input.tenantConfirmed) {
    return 'Vui lòng xác nhận người thuê đã có mặt và đồng ý với biên bản kiểm kê.';
  }
  return null;
}

export function validateSettlementInput(input: SettleDepositInput): string | null {
  if (!input.bothPartiesAgreed) {
    return 'Vui lòng xác nhận hai bên đã đối soát số liệu & thống nhất ký biên bản điện tử.';
  }
  if (!input.receiptTransactionCode.trim()) {
    return 'Vui lòng nhập hoặc tải mã giao dịch biên lai quyết toán.';
  }
  return null;
}

export function validateUnilateralInput(input: UnilateralTerminateInput): string | null {
  if (!input.inspectionPdfName.trim()) {
    return 'Vui lòng tải lên Biên bản tự kiểm tra hiện trường (PDF).';
  }
  if (input.roomConditionPhotos.length < 2) {
    return 'Bắt buộc đính kèm tối thiểu 02 ảnh chụp hiện trạng phòng thực tế.';
  }
  if (!input.landlordDeclared) {
    return 'Vui lòng đánh dấu cam đoan trách nhiệm pháp lý trước khi kích hoạt đơn phương thanh lý.';
  }
  return null;
}

export function validateRenewalInput(input: RenewalContractInput): string | null {
  if (input.newMonthlyRentVnd <= 0) {
    return 'Giá thuê phòng mới phải lớn hơn 0 đ.';
  }
  if (input.newDepositVnd < 0) {
    return 'Tiền cọc quy định mới không hợp lệ.';
  }
  if (!input.newStartDateIso || !input.newEndDateIso || input.newEndDateIso <= input.newStartDateIso) {
    return 'Ngày kết thúc hợp đồng mới phải sau ngày bắt đầu hiệu lực mới.';
  }
  if (input.extraAgreement.length > MAX_RENEWAL_AGREEMENT_CHARS) {
    return `Thỏa thuận bổ sung tối đa ${MAX_RENEWAL_AGREEMENT_CHARS} ký tự.`;
  }
  return null;
}

export function validateContractFormInput(input: CreateOrUpdateContractInput): string | null {
  if (!input.roomCode.trim()) {
    return 'Vui lòng nhập hoặc chọn mã phòng.';
  }
  if (!input.tenantName.trim()) {
    return 'Vui lòng nhập họ tên người thuê đại diện.';
  }
  if (!input.tenantPhone.trim()) {
    return 'Vui lòng nhập số điện thoại liên hệ.';
  }
  if (!input.tenantCccd.trim()) {
    return 'Vui lòng nhập số CCCD người thuê.';
  }
  if (!input.startDateIso || !input.endDateIso || input.endDateIso <= input.startDateIso) {
    return 'Ngày kết thúc hợp đồng phải sau ngày bắt đầu tính tiền thuê.';
  }
  if (input.monthlyRentVnd <= 0) {
    return 'Giá thuê hàng tháng phải lớn hơn 0 đ.';
  }
  if (input.depositVnd < 0) {
    return 'Tiền cọc không được âm.';
  }
  if (input.initialElectricReading < 0 || input.initialWaterReading < 0) {
    return 'Chỉ số điện và nước bàn giao ban đầu không được âm.';
  }
  return null;
}

export function validateContractDraftInput(input: CreateOrUpdateContractInput): string | null {
  if (
    input.monthlyRentVnd < 0 ||
    input.depositVnd < 0 ||
    input.electricityRateVnd < 0 ||
    input.waterRateVnd < 0 ||
    input.initialElectricReading < 0 ||
    input.initialWaterReading < 0
  ) {
    return 'Đơn giá và chỉ số bàn giao trong bản nháp không được mang giá trị âm.';
  }
  if (input.startDateIso && input.endDateIso && input.endDateIso <= input.startDateIso) {
    return 'Ngày kết thúc hợp đồng phải sau ngày bắt đầu tính tiền thuê.';
  }
  return null;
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

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildContractsCsvReport(contracts: LandlordContractItem[]): string {
  const headers = [
    'Mã hợp đồng',
    'Phòng',
    'Tầng',
    'Đại diện thuê',
    'SĐT',
    'Thời hạn (tháng)',
    'Bắt đầu',
    'Kết thúc',
    'Giá thuê (VND)',
    'Tiền cọc (VND)',
    'Trạng thái',
  ];

  const rows = contracts.map((item) =>
    [
      item.contractCode,
      item.roomCode,
      item.floorLabel,
      item.tenant.name,
      item.tenant.phone,
      String(item.durationMonths),
      formatIsoToDisplayDate(item.startDateIso),
      formatIsoToDisplayDate(item.endDateIso),
      String(item.monthlyRentVnd),
      String(item.depositVnd),
      item.status,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\n')}`;
}
