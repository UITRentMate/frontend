import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import { mapContractApiError } from '@/utils/contractValidators';

import type {
  PaginatedRoomResponse,
  PublicRoomDetailDTO,
  RoomSearchParams,
} from '../types';
import { buildRoomSearchQueryParams, validateRoomId } from '../utils/searchQuery';

const DISCOVERY_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_UUID: 'Mã phòng không đúng định dạng UUID v4.',
  ROOM_NOT_FOUND: 'Phòng trọ không tồn tại hoặc hiện không khả dụng công khai.',
  VALIDATION_ERROR: 'Dữ liệu tìm kiếm không hợp lệ.',
};

export const publicRoomDiscoveryApi = {
  /**
   * SEARCH-01: GET /api/v1/rooms/search (Public, no Bearer required)
   */
  async searchRooms(
    params?: RoomSearchParams,
    signal?: AbortSignal,
  ): Promise<PaginatedRoomResponse> {
    const query = buildRoomSearchQueryParams(params);
    try {
      const response = await apiClient.get<PaginatedRoomResponse>(
        ENDPOINTS.ROOM_DISCOVERY.SEARCH,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        DISCOVERY_ERROR_MESSAGES,
        'Không thể tìm kiếm danh sách phòng trọ.',
      );
    }
  },

  /**
   * SEARCH-02: GET /api/v1/rooms/{roomId} (Canonical public room detail)
   */
  async getPublicRoomDetail(
    roomId: string,
    signal?: AbortSignal,
  ): Promise<PublicRoomDetailDTO> {
    const idError = validateRoomId(roomId);
    if (idError) {
      throw new Error(idError);
    }
    try {
      const response = await apiClient.get<PublicRoomDetailDTO>(
        ENDPOINTS.ROOM_DISCOVERY.DETAIL(roomId.trim()),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        DISCOVERY_ERROR_MESSAGES,
        'Không thể tải thông tin chi tiết phòng trọ.',
      );
    }
  },
};

export default publicRoomDiscoveryApi;
