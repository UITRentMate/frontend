import {
  isValidIsoDate,
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  ContractsListQueryParams,
  RecordContractHandoverPayload,
  SubmitDepositReceiptPayload,
  UpdateContractDraftRequest,
} from '../types';

const METER_READING_REGEX = /^[0-9]{1,9}(\.[0-9]{1,3})?$/;
const DEPOSIT_AMOUNT_REGEX = /^[0-9]{1,12}(\.[0-9]{1,2})?$/;
const ZERO_AMOUNT_REGEX = /^0+(\.0+)?$/;
const MAX_FEE_ITEMS = 50;
const MAX_FEE_NAME_LENGTH = 100;
const MAX_FEE_AMOUNT = 999_999_999_999.99;

export function buildContractsListParams(
  params: ContractsListQueryParams = {},
): ContractsListQueryParams {
  const err = validatePagination(params.page, params.pageSize);
  if (err) throw new Error(err);

  const query: ContractsListQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.search?.trim()) query.search = params.search.trim().slice(0, 100);
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;
  return query;
}

function addOneMonthIso(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const nextYear = m === 12 ? y + 1 : y;
  const nextMonth = m === 12 ? 1 : m + 1;
  const maxDayInNextMonth = new Date(Date.UTC(nextYear, nextMonth, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDayInNextMonth);
  return `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

export function validateDraftUpdate(
  payload: UpdateContractDraftRequest,
): string | null {
  if (!isValidIsoDate(payload.startDate) || !isValidIsoDate(payload.endDate)) {
    return 'Ngày bắt đầu và ngày kết thúc phải theo định dạng YYYY-MM-DD.';
  }
  if (payload.endDate < addOneMonthIso(payload.startDate)) {
    return 'Thời hạn hợp đồng phải tối thiểu 1 tháng.';
  }
  if (payload.serviceFees.length > MAX_FEE_ITEMS) {
    return `Tối đa ${MAX_FEE_ITEMS} khoản phí dịch vụ.`;
  }
  const seenFeeNames = new Set<string>();
  for (const fee of payload.serviceFees) {
    const name = fee.feeName.trim();
    if (name.length === 0 || name.length > MAX_FEE_NAME_LENGTH) {
      return `Tên phí dịch vụ phải từ 1 đến ${MAX_FEE_NAME_LENGTH} ký tự.`;
    }
    const normalizedName = name.toLowerCase();
    if (seenFeeNames.has(normalizedName)) {
      return `Khoản phí dịch vụ "${name}" bị trùng tên.`;
    }
    seenFeeNames.add(normalizedName);
    if (
      !Number.isFinite(fee.monthlyAmount) ||
      fee.monthlyAmount < 0 ||
      fee.monthlyAmount > MAX_FEE_AMOUNT
    ) {
      return 'Mức phí dịch vụ không hợp lệ.';
    }
  }
  return null;
}

export function validateRevisionNote(note: string): string | null {
  const trimmed = note.trim();
  if (trimmed.length < 5 || trimmed.length > 1000) {
    return 'Ghi chú yêu cầu chỉnh sửa phải từ 5 đến 1000 ký tự.';
  }
  return null;
}

export function validateCancelHoldReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < 10 || trimmed.length > 500) {
    return 'Lý do hủy giữ chỗ phải từ 10 đến 500 ký tự.';
  }
  return null;
}

export function validateRejectReceiptReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < 10 || trimmed.length > 1000) {
    return 'Lý do từ chối biên nhận phải từ 10 đến 1000 ký tự.';
  }
  return null;
}

export function validateHandoverInput(payload: {
  electricityE0: string;
  waterW0: string;
  electricPhoto: { type: string; size: number } | null | undefined;
  waterPhoto: { type: string; size: number } | null | undefined;
}): string | null {
  if (!METER_READING_REGEX.test(payload.electricityE0.trim())) {
    return 'Chỉ số điện đầu kỳ (E0) phải là số không âm với tối đa 3 chữ số thập phân.';
  }
  if (!METER_READING_REGEX.test(payload.waterW0.trim())) {
    return 'Chỉ số nước đầu kỳ (W0) phải là số không âm với tối đa 3 chữ số thập phân.';
  }
  const electricErr = validateImageUploadFile(payload.electricPhoto, 'Ảnh công tơ điện');
  if (electricErr) return electricErr;
  return validateImageUploadFile(payload.waterPhoto, 'Ảnh công tơ nước');
}

export function validateDepositReceiptInput(payload: {
  amount: string;
  proof: { type: string; size: number } | null | undefined;
}): string | null {
  const amount = payload.amount.trim();
  if (!DEPOSIT_AMOUNT_REGEX.test(amount) || ZERO_AMOUNT_REGEX.test(amount)) {
    return 'Số tiền cọc phải là số dương với tối đa 2 chữ số thập phân.';
  }
  return validateImageUploadFile(payload.proof, 'Ảnh biên nhận tiền cọc');
}

export type HandoverValidationPayload = RecordContractHandoverPayload;
export type DepositReceiptValidationPayload = SubmitDepositReceiptPayload;
