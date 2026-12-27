import { isValidUuidV4, validatePagination } from '@/utils/contractValidators';

import type { RoomSearchParams, RoomSearchQueryParams } from '../types';

export { isValidUuidV4 };

const MAX_CAPACITY = 50;

export function validateRoomId(roomId: string): string | null {
  if (!roomId || !isValidUuidV4(roomId)) {
    return 'Mã phòng không đúng định dạng UUID v4.';
  }
  return null;
}

export function buildRoomSearchQueryParams(
  params: RoomSearchParams = {},
): RoomSearchQueryParams {
  const paginationError = validatePagination(params.page, params.pageSize);
  if (paginationError) {
    throw new Error(paginationError);
  }

  if (params.minPrice !== undefined && (!Number.isFinite(params.minPrice) || params.minPrice < 0)) {
    throw new Error('minPrice phải lớn hơn hoặc bằng 0.');
  }
  if (params.maxPrice !== undefined && (!Number.isFinite(params.maxPrice) || params.maxPrice < 0)) {
    throw new Error('maxPrice phải lớn hơn hoặc bằng 0.');
  }
  if (
    params.minPrice !== undefined &&
    params.maxPrice !== undefined &&
    params.maxPrice < params.minPrice
  ) {
    throw new Error('maxPrice không được nhỏ hơn minPrice.');
  }

  if (params.minArea !== undefined && (!Number.isFinite(params.minArea) || params.minArea < 0)) {
    throw new Error('minArea phải lớn hơn hoặc bằng 0.');
  }
  if (params.maxArea !== undefined && (!Number.isFinite(params.maxArea) || params.maxArea < 0)) {
    throw new Error('maxArea phải lớn hơn hoặc bằng 0.');
  }
  if (
    params.minArea !== undefined &&
    params.maxArea !== undefined &&
    params.maxArea < params.minArea
  ) {
    throw new Error('maxArea không được nhỏ hơn minArea.');
  }

  if (
    params.capacity !== undefined &&
    (!Number.isInteger(params.capacity) || params.capacity < 1 || params.capacity > MAX_CAPACITY)
  ) {
    throw new Error(`capacity phải là số nguyên từ 1 đến ${MAX_CAPACITY}.`);
  }

  const query: RoomSearchQueryParams = {};

  const keyword = params.keyword?.trim();
  if (keyword) query.keyword = keyword.slice(0, 100);

  const province = params.province?.trim();
  if (province) query.province = province.slice(0, 50);

  const district = params.district?.trim();
  if (district) query.district = district.slice(0, 50);

  if (params.minPrice !== undefined) query.minPrice = params.minPrice;
  if (params.maxPrice !== undefined) query.maxPrice = params.maxPrice;
  if (params.minArea !== undefined) query.minArea = params.minArea;
  if (params.maxArea !== undefined) query.maxArea = params.maxArea;
  if (params.capacity !== undefined) query.capacity = params.capacity;

  if (params.amenities && params.amenities.length > 0) {
    const cleaned = params.amenities.map((id) => id.trim()).filter(Boolean);
    if (cleaned.length > 30) {
      throw new Error('Chỉ được lọc tối đa 30 tiện ích cùng lúc.');
    }
    for (const id of cleaned) {
      if (!isValidUuidV4(id)) {
        throw new Error('Danh sách tiện ích chứa UUID v4 không hợp lệ.');
      }
    }
    if (cleaned.length > 0) {
      query.amenities = cleaned.join(',');
    }
  }

  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;

  return query;
}
