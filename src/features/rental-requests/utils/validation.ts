import {
  isValidIsoDate,
  isValidUuidV4,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  CreateRentalRequestPayload,
  RentalRequestsQueryParams,
} from '../types';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_REASON_LENGTH = 1000;
const MAX_PAGE_SIZE = 100;

export function validateCreateRentalRequest(
  payload: CreateRentalRequestPayload,
): string | null {
  if (!isValidUuidV4(payload.roomId)) {
    return 'Mã phòng không đúng định dạng UUID v4.';
  }
  if (!isValidIsoDate(payload.desiredMoveInDate)) {
    return 'Ngày dự kiến bắt đầu thuê phải đúng định dạng YYYY-MM-DD.';
  }
  if (
    payload.durationMonths !== undefined &&
    payload.durationMonths !== null &&
    (!Number.isInteger(payload.durationMonths) ||
      payload.durationMonths < 1 ||
      payload.durationMonths > 60)
  ) {
    return 'Thời hạn dự kiến thuê phải là số nguyên từ 1 đến 60 tháng.';
  }
  if (
    payload.message !== undefined &&
    payload.message !== null &&
    payload.message.length > MAX_MESSAGE_LENGTH
  ) {
    return `Lời nhắn không được vượt quá ${MAX_MESSAGE_LENGTH} ký tự.`;
  }
  if (
    payload.roommateGroupId !== undefined &&
    payload.roommateGroupId !== null &&
    !isValidUuidV4(payload.roommateGroupId)
  ) {
    return 'Mã nhóm ở ghép không đúng định dạng UUID v4.';
  }
  return null;
}

export function validateRentalRejectReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length === 0) {
    return 'Lý do từ chối không được để trống.';
  }
  if (trimmed.length > MAX_REASON_LENGTH) {
    return `Lý do từ chối không được vượt quá ${MAX_REASON_LENGTH} ký tự.`;
  }
  return null;
}

export function buildRentalRequestsParams(
  params: RentalRequestsQueryParams = {},
): RentalRequestsQueryParams {
  const paginationError = validatePagination(
    params.page,
    params.pageSize,
    MAX_PAGE_SIZE,
  );
  if (paginationError) {
    throw new Error(paginationError);
  }

  const query: RentalRequestsQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.roomId) {
    if (!isValidUuidV4(params.roomId)) {
      throw new Error('Mã phòng không đúng định dạng UUID v4.');
    }
    query.roomId = params.roomId.trim();
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;
  return query;
}
