import {
  isValidIsoDateTimeWithOffset,
  isValidUuid,
  validateImageUploadBatch,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  AcceptRepairTicketPayload,
  RepairCostBearer,
  RepairTicketPriority,
  RepairTicketsListQueryParams,
} from '../types';

const CLOCK_SKEW_BUFFER_MS = 5 * 60 * 1000;
const MAX_REPAIR_COST = 999_999_999_999.99;

export function validateCreateRepairTicketPayload(payload: {
  roomId?: string;
  propertyId?: string;
  title: string;
  description: string;
  priority?: RepairTicketPriority;
  attachments: ReadonlyArray<{ type: string; size: number; name?: string }>;
}): string | null {
  if (!payload.roomId && !payload.propertyId) {
    return 'Vui lòng chọn phòng trọ hoặc khu trọ bị sự cố.';
  }
  if (payload.roomId && !isValidUuid(payload.roomId)) {
    return 'Mã phòng không đúng định dạng UUID.';
  }
  if (payload.propertyId && !isValidUuid(payload.propertyId)) {
    return 'Mã khu trọ không đúng định dạng UUID.';
  }
  const title = payload.title.trim();
  if (title.length < 5 || title.length > 200) {
    return 'Tiêu đề sự cố phải từ 5 đến 200 ký tự.';
  }
  const description = payload.description.trim();
  if (description.length < 10 || description.length > 2000) {
    return 'Mô tả sự cố phải từ 10 đến 2000 ký tự.';
  }
  return validateImageUploadBatch(payload.attachments, 1, 5, 'ảnh hiện trường');
}

export function validateAcceptRepairTicketPayload(
  payload: AcceptRepairTicketPayload,
): string | null {
  const plan = payload.resolutionPlan.trim();
  if (plan.length < 5 || plan.length > 1000) {
    return 'Phương án xử lý phải từ 5 đến 1000 ký tự.';
  }
  if (!isValidIsoDateTimeWithOffset(payload.scheduledAt)) {
    return 'Thời điểm dự kiến sửa chữa phải theo chuẩn ISO 8601 có múi giờ.';
  }
  if (Date.parse(payload.scheduledAt) < Date.now() - CLOCK_SKEW_BUFFER_MS) {
    return 'Thời điểm dự kiến sửa chữa không được ở quá khứ quá 5 phút.';
  }
  return null;
}

export function validateCompleteRepairTicketPayload(payload: {
  attachments: ReadonlyArray<{ type: string; size: number; name?: string }>;
  repairCost?: number;
  costBearer?: RepairCostBearer;
}): string | null {
  const hasCost = payload.repairCost !== undefined;
  const hasBearer = payload.costBearer !== undefined;
  if (hasCost !== hasBearer) {
    return 'Vui lòng cung cấp đồng thời cả chi phí sửa chữa (repairCost) và bên chịu phí (costBearer).';
  }
  if (
    hasCost &&
    (!Number.isFinite(payload.repairCost) ||
      (payload.repairCost ?? -1) < 0 ||
      (payload.repairCost ?? 0) > MAX_REPAIR_COST ||
      !/^\d+(\.\d{1,2})?$/.test(String(payload.repairCost)))
  ) {
    return 'Chi phí sửa chữa không hợp lệ (tối đa 2 chữ số thập phân).';
  }
  if (
    hasBearer &&
    payload.costBearer !== 'LANDLORD' &&
    payload.costBearer !== 'TENANT'
  ) {
    return 'Bên chịu chi phí chỉ chấp nhận LANDLORD hoặc TENANT.';
  }
  return validateImageUploadBatch(payload.attachments, 1, 5, 'ảnh hoàn tất sửa chữa');
}

export function validateRejectRepairCompletionPayload(payload: {
  reason: string;
  attachments?: ReadonlyArray<{ type: string; size: number; name?: string }>;
}): string | null {
  const reason = payload.reason.trim();
  if (reason.length < 10 || reason.length > 1000) {
    return 'Lý do nghiệm thu chưa đạt phải từ 10 đến 1000 ký tự.';
  }
  if (payload.attachments && payload.attachments.length > 0) {
    return validateImageUploadBatch(payload.attachments, 0, 3, 'ảnh đối chứng');
  }
  return null;
}

export function buildRepairTicketsListParams(
  params: RepairTicketsListQueryParams = {},
): RepairTicketsListQueryParams {
  const limitOrPageSize = params.limit ?? params.pageSize;
  const err = validatePagination(params.page, limitOrPageSize);
  if (err) throw new Error(err);
  if (params.page !== undefined && params.page > 10_000) {
    throw new Error('page tối đa 10000.');
  }

  const query: RepairTicketsListQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.priority) query.priority = params.priority;
  if (params.propertyId) {
    if (!isValidUuid(params.propertyId)) {
      throw new Error('Mã khu trọ không đúng định dạng UUID.');
    }
    query.propertyId = params.propertyId.trim();
  }
  if (params.roomId) {
    if (!isValidUuid(params.roomId)) {
      throw new Error('Mã phòng không đúng định dạng UUID.');
    }
    query.roomId = params.roomId.trim();
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) {
    query.limit = params.limit;
  } else if (params.pageSize !== undefined) {
    query.pageSize = params.pageSize;
  }
  return query;
}
