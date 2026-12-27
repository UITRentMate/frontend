import {
  isValidBillingMonth,
  isValidHttpUrl,
  isValidIsoDateTimeWithOffset,
  isValidUuid,
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  CancelInvoiceRequest,
  CreateInvoiceRequest,
  InvoicesListQueryParams,
  MeterType,
  PositiveLineItemInput,
  RoomMeterReadingsQueryParams,
  UpdateDraftInvoiceRequest,
} from '../types';

const METER_READING_REGEX = /^\d{1,9}(\.\d{1,3})?$/;
const MAX_LIMIT = 100;

function validatePositiveItems(
  items: PositiveLineItemInput[],
  maxItems: number,
  requireNonEmpty: boolean,
): string | null {
  if (requireNonEmpty && items.length === 0) {
    return 'Cần ít nhất 1 khoản mục hóa đơn.';
  }
  if (items.length > maxItems) {
    return `Tối đa ${maxItems} khoản mục hóa đơn.`;
  }
  for (const item of items) {
    const desc = item.description.trim();
    if (desc.length === 0 || desc.length > 500) {
      return 'Mô tả khoản mục phải từ 1 đến 500 ký tự.';
    }
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      return 'Số lượng phải lớn hơn 0.';
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice <= 0) {
      return 'Đơn giá phải lớn hơn 0.';
    }
  }
  return null;
}

export function validateRecordMeterReadingPayload(payload: {
  billingMonth: string;
  meterType: MeterType;
  currentValue: string;
  photo?: { type: string; size: number } | null;
}): string | null {
  if (!isValidBillingMonth(payload.billingMonth)) {
    return 'Kỳ hóa đơn (billingMonth) phải đúng định dạng YYYY-MM.';
  }
  if (payload.meterType !== 'ELECTRICITY' && payload.meterType !== 'WATER') {
    return 'Loại đồng hồ chỉ chấp nhận ELECTRICITY hoặc WATER.';
  }
  if (!METER_READING_REGEX.test(payload.currentValue.trim())) {
    return 'Chỉ số đồng hồ phải là số không âm với tối đa 3 chữ số thập phân.';
  }
  if (payload.photo) {
    return validateImageUploadFile(payload.photo, 'Ảnh đồng hồ điện/nước');
  }
  return null;
}

export function buildRoomMeterReadingsParams(
  params: RoomMeterReadingsQueryParams = {},
): RoomMeterReadingsQueryParams {
  const err = validatePagination(params.page, params.limit, MAX_LIMIT);
  if (err) throw new Error(err);

  const query: RoomMeterReadingsQueryParams = {};
  if (params.meterType) query.meterType = params.meterType;
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  return query;
}

export function validateCreateInvoicePayload(
  payload: CreateInvoiceRequest,
): string | null {
  if (payload.dueAt && !isValidIsoDateTimeWithOffset(payload.dueAt)) {
    return 'Hạn thanh toán (dueAt) phải đúng định dạng ISO 8601 có múi giờ.';
  }

  if (payload.invoiceType === 'MONTHLY') {
    if (!isValidBillingMonth(payload.billingMonth)) {
      return 'Kỳ hóa đơn (billingMonth) phải đúng định dạng YYYY-MM.';
    }
    if (payload.additionalItems) {
      return validatePositiveItems(payload.additionalItems, 50, false);
    }
    return null;
  }

  if (!isValidUuid(payload.adjustsInvoiceId)) {
    return 'Mã hóa đơn gốc cần điều chỉnh không đúng định dạng UUID.';
  }
  const reason = payload.reason.trim();
  if (reason.length < 3 || reason.length > 1000) {
    return 'Lý do điều chỉnh phải từ 3 đến 1000 ký tự.';
  }
  if (payload.evidenceUrl !== undefined && payload.evidenceUrl !== null && !isValidHttpUrl(payload.evidenceUrl)) {
    return 'URL bằng chứng điều chỉnh không hợp lệ.';
  }
  return validatePositiveItems(payload.items, 50, true);
}

export function validateUpdateDraftInvoicePayload(
  payload: UpdateDraftInvoiceRequest,
): string | null {
  if (payload.dueAt && !isValidIsoDateTimeWithOffset(payload.dueAt)) {
    return 'Hạn thanh toán (dueAt) phải đúng định dạng ISO 8601 có múi giờ.';
  }
  if (payload.items !== undefined) {
    if (payload.items.length === 0 || payload.items.length > 100) {
      return 'Danh sách khoản mục phải có từ 1 đến 100 dòng.';
    }
    for (const item of payload.items) {
      const err = validatePositiveItems([item], 1, true);
      if (err) return err;
      if (item.reason !== undefined && item.reason !== null && item.reason.length > 1000) {
        return 'Lý do dòng hóa đơn tối đa 1000 ký tự.';
      }
      if (item.evidenceUrl !== undefined && item.evidenceUrl !== null && !isValidHttpUrl(item.evidenceUrl)) {
        return 'URL bằng chứng dòng hóa đơn không hợp lệ.';
      }
    }
  }
  return null;
}

export function validateCancelInvoicePayload(
  payload: CancelInvoiceRequest,
): string | null {
  const reason = payload.cancelledReason.trim();
  if (reason.length < 3 || reason.length > 1000) {
    return 'Lý do hủy hóa đơn phải từ 3 đến 1000 ký tự.';
  }
  return null;
}

export function buildInvoicesListParams(
  params: InvoicesListQueryParams = {},
): InvoicesListQueryParams {
  const err = validatePagination(params.page, params.limit, MAX_LIMIT);
  if (err) throw new Error(err);

  const query: InvoicesListQueryParams = {};
  if (params.contractId) {
    if (!isValidUuid(params.contractId)) {
      throw new Error('Mã hợp đồng không đúng định dạng UUID.');
    }
    query.contractId = params.contractId.trim();
  }
  if (params.roomId) {
    if (!isValidUuid(params.roomId)) {
      throw new Error('Mã phòng không đúng định dạng UUID.');
    }
    query.roomId = params.roomId.trim();
  }
  if (params.billingMonth) {
    if (!isValidBillingMonth(params.billingMonth)) {
      throw new Error('Kỳ hóa đơn (billingMonth) phải đúng định dạng YYYY-MM.');
    }
    query.billingMonth = params.billingMonth.trim();
  }
  if (params.status) query.status = params.status;
  if (params.invoiceType) query.invoiceType = params.invoiceType;
  if (params.search !== undefined) {
    const trimmed = params.search.trim();
    if (trimmed.length > 100) {
      throw new Error('Từ khóa tìm kiếm tối đa 100 ký tự.');
    }
    if (trimmed.length > 0) {
      query.search = trimmed;
    }
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  return query;
}
