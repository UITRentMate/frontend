import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  isValidUuidV4,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CreateRoomRequest,
  LandlordRoomDetailResponse,
  LandlordRoomsQueryParams,
  PaginatedLandlordRoomsResponse,
  UpdateOperationalStatusRequest,
  UpdateRoomRequest,
  UpdateVisibilityRequest,
} from '../types';
import {
  buildLandlordRoomsParams,
  validateOperationalStatusTransition,
  validateRoomPayload,
} from '../utils/validation';

const ROOM_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  DUPLICATE_ROOM_CODE: 'Mã phòng đã tồn tại trong khu trọ này.',
  INVALID_STATUS_TRANSITION:
    'Chủ trọ chỉ được phép chuyển trạng thái giữa VACANT và MAINTENANCE.',
  ACTIVE_CONTRACT_EXISTS:
    'Không thể chuyển sang bảo trì khi phòng đang có hợp đồng hoặc yêu cầu thuê có hiệu lực.',
  VISIBILITY_CONDITION_FAILED:
    'Không thể hiển thị phòng khi chưa đủ điều kiện công khai (VACANT, chưa lưu trữ, khu trọ & chủ trọ ACTIVE).',
  NOT_FOUND:
    'Khu trọ hoặc phòng trọ không tồn tại hoặc bạn không có quyền truy cập.',
  FORBIDDEN: 'Bạn không có quyền thao tác trên phòng trọ này.',
  VALIDATION_ERROR: 'Dữ liệu phòng trọ không hợp lệ.',
};

function assertUuid(id: string, label: string): string {
  const trimmed = id.trim();
  if (!isValidUuidV4(trimmed)) {
    throw new Error(`${label} không đúng định dạng UUID v4.`);
  }
  return trimmed;
}

export const landlordRoomsApi = {
  /**
   * POST /api/v1/landlord/properties/{propertyId}/rooms
   */
  async create(
    propertyId: string,
    payload: CreateRoomRequest,
  ): Promise<LandlordRoomDetailResponse> {
    const validPropertyId = assertUuid(propertyId, 'Mã khu trọ');
    const validationError = validateRoomPayload(payload);
    if (validationError) throw new Error(validationError);

    try {
      const response = await apiClient.post<LandlordRoomDetailResponse>(
        ENDPOINTS.LANDLORD_ROOMS.CREATE(validPropertyId),
        {
          ...payload,
          roomCode: payload.roomCode.trim(),
          serviceFees: payload.serviceFees?.map((fee) => ({
            ...fee,
            feeName: fee.feeName.trim(),
          })),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể tạo phòng trọ mới.',
      );
    }
  },

  /**
   * GET /api/v1/landlord/properties/{propertyId}/rooms
   */
  async listByProperty(
    propertyId: string,
    params?: LandlordRoomsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedLandlordRoomsResponse> {
    const validPropertyId = assertUuid(propertyId, 'Mã khu trọ');
    const query = buildLandlordRoomsParams(params);
    try {
      const response = await apiClient.get<PaginatedLandlordRoomsResponse>(
        ENDPOINTS.LANDLORD_ROOMS.LIST_BY_PROPERTY(validPropertyId),
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể tải danh sách phòng của khu trọ.',
      );
    }
  },

  /**
   * GET /api/v1/landlord/rooms/{roomId}
   */
  async getDetail(
    roomId: string,
    signal?: AbortSignal,
  ): Promise<LandlordRoomDetailResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    try {
      const response = await apiClient.get<LandlordRoomDetailResponse>(
        ENDPOINTS.LANDLORD_ROOMS.DETAIL(validRoomId),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể tải chi tiết phòng trọ.',
      );
    }
  },

  /**
   * PUT /api/v1/landlord/rooms/{roomId}
   */
  async update(
    roomId: string,
    payload: UpdateRoomRequest,
  ): Promise<LandlordRoomDetailResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    const validationError = validateRoomPayload(payload);
    if (validationError) throw new Error(validationError);

    try {
      const response = await apiClient.put<LandlordRoomDetailResponse>(
        ENDPOINTS.LANDLORD_ROOMS.UPDATE(validRoomId),
        {
          ...payload,
          roomCode: payload.roomCode.trim(),
          serviceFees: payload.serviceFees?.map((fee) => ({
            ...fee,
            feeName: fee.feeName.trim(),
          })),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể cập nhật thông tin phòng trọ.',
      );
    }
  },

  /**
   * PATCH /api/v1/landlord/rooms/{roomId}/operational-status
   */
  async updateOperationalStatus(
    roomId: string,
    payload: UpdateOperationalStatusRequest,
  ): Promise<LandlordRoomDetailResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    const transitionError = validateOperationalStatusTransition(
      payload.occupancyStatus,
    );
    if (transitionError) throw new Error(transitionError);

    try {
      const response = await apiClient.patch<LandlordRoomDetailResponse>(
        ENDPOINTS.LANDLORD_ROOMS.OPERATIONAL_STATUS(validRoomId),
        payload,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể cập nhật trạng thái vận hành phòng.',
      );
    }
  },

  /**
   * PATCH /api/v1/landlord/rooms/{roomId}/visibility
   */
  async updateVisibility(
    roomId: string,
    payload: UpdateVisibilityRequest,
  ): Promise<LandlordRoomDetailResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    try {
      const response = await apiClient.patch<LandlordRoomDetailResponse>(
        ENDPOINTS.LANDLORD_ROOMS.VISIBILITY(validRoomId),
        payload,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        ROOM_ERROR_MESSAGES,
        'Không thể cập nhật trạng thái hiển thị công khai.',
      );
    }
  },
};

export default landlordRoomsApi;
