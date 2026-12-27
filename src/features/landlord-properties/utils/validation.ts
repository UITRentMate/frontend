import {
  isValidHttpUrl,
  isValidUuidV4,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  CreatePropertyRequest,
  LandlordPropertiesQueryParams,
} from '../types';

const MAX_NAME_LENGTH = 200;
const MAX_ADDRESS_LENGTH = 500;
const MAX_HOUSE_RULES_LENGTH = 2000;

export function validatePropertyPayload(
  payload: CreatePropertyRequest,
): string | null {
  const name = payload.name.trim();
  if (name.length === 0 || name.length > MAX_NAME_LENGTH) {
    return `Tên khu trọ phải từ 1 đến ${MAX_NAME_LENGTH} ký tự.`;
  }

  const address = payload.address.trim();
  if (address.length === 0 || address.length > MAX_ADDRESS_LENGTH) {
    return `Địa chỉ khu trọ phải từ 1 đến ${MAX_ADDRESS_LENGTH} ký tự.`;
  }

  if (
    payload.houseRules !== undefined &&
    payload.houseRules !== null &&
    payload.houseRules.length > MAX_HOUSE_RULES_LENGTH
  ) {
    return `Nội quy khu trọ không được vượt quá ${MAX_HOUSE_RULES_LENGTH} ký tự.`;
  }

  if (
    payload.coverImageUrl !== undefined &&
    payload.coverImageUrl !== null &&
    payload.coverImageUrl.trim() !== '' &&
    !isValidHttpUrl(payload.coverImageUrl)
  ) {
    return 'Đường dẫn ảnh bìa phải là URL HTTP/HTTPS hợp lệ.';
  }

  if (payload.amenityIds) {
    for (const id of payload.amenityIds) {
      if (!isValidUuidV4(id)) {
        return 'Danh sách tiện ích khu trọ chứa UUID v4 không hợp lệ.';
      }
    }
  }

  return null;
}

export function buildLandlordPropertiesParams(
  params: LandlordPropertiesQueryParams = {},
): LandlordPropertiesQueryParams {
  const paginationError = validatePagination(params.page, params.pageSize);
  if (paginationError) {
    throw new Error(paginationError);
  }

  const result: LandlordPropertiesQueryParams = {};
  if (params.page !== undefined) result.page = params.page;
  if (params.pageSize !== undefined) result.pageSize = params.pageSize;

  const search = params.search?.trim();
  if (search) result.search = search;
  if (params.status) result.status = params.status;

  return result;
}
