import { isValidUuid, validatePagination } from '@/utils/contractValidators';

import type {
  CreateRoomRequest,
  LandlordRoomsQueryParams,
  RoomOccupancyStatus,
} from '../types';

const MAX_ROOM_CODE_LENGTH = 50;
const MAX_ROOM_DESCRIPTION_LENGTH = 2000;
const MAX_FLOOR = 200;
const MAX_AREA_M2 = 1000;
const MAX_OCCUPANTS = 50;
const MAX_FEE_NAME_LENGTH = 100;
const MAX_ROOM_MONEY_AMOUNT = 999_999_999_999; // DECIMAL(14, 2)
const MAX_ROOM_UTILITY_RATE = 9_999_999_999; // DECIMAL(12, 2)

export function validateRoomPayload(payload: CreateRoomRequest): string | null {
  const roomCode = payload.roomCode.trim();
  if (roomCode.length === 0 || roomCode.length > MAX_ROOM_CODE_LENGTH) {
    return `Mã phòng phải từ 1 đến ${MAX_ROOM_CODE_LENGTH} ký tự.`;
  }

  if (
    payload.description !== undefined &&
    payload.description !== null &&
    payload.description.trim().length > MAX_ROOM_DESCRIPTION_LENGTH
  ) {
    return `Mô tả phòng không được vượt quá ${MAX_ROOM_DESCRIPTION_LENGTH} ký tự.`;
  }

  if (
    payload.floor !== undefined &&
    payload.floor !== null &&
    (!Number.isInteger(payload.floor) || payload.floor < 0 || payload.floor > MAX_FLOOR)
  ) {
    return `Số tầng phải là số nguyên từ 0 đến ${MAX_FLOOR}.`;
  }

  if (
    !Number.isFinite(payload.areaM2) ||
    payload.areaM2 <= 0 ||
    payload.areaM2 > MAX_AREA_M2
  ) {
    return `Diện tích phòng phải lớn hơn 0 và không vượt quá ${MAX_AREA_M2} m².`;
  }

  if (
    !Number.isInteger(payload.maxOccupants) ||
    payload.maxOccupants < 1 ||
    payload.maxOccupants > MAX_OCCUPANTS
  ) {
    return `Sức chứa tối đa phải là số nguyên từ 1 đến ${MAX_OCCUPANTS} người.`;
  }

  const nonNegativeFields: ReadonlyArray<[string, number, number]> = [
    ['Giá thuê hàng tháng', payload.monthlyRent, MAX_ROOM_MONEY_AMOUNT],
    ['Tiền đặt cọc', payload.depositRequired, MAX_ROOM_MONEY_AMOUNT],
    ['Đơn giá điện', payload.electricityRate, MAX_ROOM_UTILITY_RATE],
    ['Đơn giá nước', payload.waterRate, MAX_ROOM_UTILITY_RATE],
  ];
  for (const [label, value, maxValue] of nonNegativeFields) {
    if (!Number.isFinite(value) || value < 0) {
      return `${label} phải là số lớn hơn hoặc bằng 0.`;
    }
    if (value > maxValue) {
      return `${label} vượt quá giới hạn tối đa ${maxValue.toLocaleString('vi-VN')} đ.`;
    }
  }

  if (payload.amenityIds) {
    for (const id of payload.amenityIds) {
      if (!isValidUuid(id)) {
        return 'Danh sách tiện ích phòng chứa UUID không hợp lệ.';
      }
    }
  }

  if (payload.serviceFees) {
    for (const fee of payload.serviceFees) {
      const feeName = fee.feeName.trim();
      if (feeName.length === 0 || feeName.length > MAX_FEE_NAME_LENGTH) {
        return `Tên phí dịch vụ phải từ 1 đến ${MAX_FEE_NAME_LENGTH} ký tự.`;
      }
      if (!Number.isFinite(fee.monthlyAmount) || fee.monthlyAmount < 0) {
        return 'Mức phí dịch vụ hàng tháng phải lớn hơn hoặc bằng 0.';
      }
      if (fee.monthlyAmount > MAX_ROOM_MONEY_AMOUNT) {
        return 'Mức phí dịch vụ hàng tháng tối đa 999.999.999.999 đ.';
      }
    }
  }

  return null;
}

/**
 * State machine guard: landlord may only toggle VACANT <-> MAINTENANCE.
 * Transitioning to HELD or RENTED is strictly forbidden (409 Conflict on backend).
 */
export function validateOperationalStatusTransition(
  nextStatus: RoomOccupancyStatus,
): string | null {
  if (nextStatus !== 'VACANT' && nextStatus !== 'MAINTENANCE') {
    return 'Chủ trọ chỉ được phép chuyển trạng thái phòng giữa Đang trống và Bảo trì.';
  }
  return null;
}

export function buildLandlordRoomsParams(
  params: LandlordRoomsQueryParams = {},
): LandlordRoomsQueryParams {
  const paginationError = validatePagination(params.page, params.pageSize);
  if (paginationError) {
    throw new Error(paginationError);
  }

  const result: LandlordRoomsQueryParams = {};
  if (params.page !== undefined) result.page = params.page;
  if (params.pageSize !== undefined) result.pageSize = params.pageSize;

  const search = params.search?.trim();
  if (search) result.search = search;
  if (params.occupancyStatus) result.occupancyStatus = params.occupancyStatus;
  if (params.visibilityStatus) result.visibilityStatus = params.visibilityStatus;

  return result;
}
