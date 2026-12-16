import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { Building, Room, RoomFilters } from '@/types/room';

import { EMPTY_FILTERS } from '../filters';

function extractStatusCode(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const status = (error as { statusCode?: unknown }).statusCode;
    if (typeof status === 'number') return status;
  }
  return undefined;
}

export const roomsApi = {
  /** Homepage: phòng đang còn trống. */
  async getAvailableRooms(
    filters: RoomFilters = EMPTY_FILTERS,
    signal?: AbortSignal,
  ): Promise<Room[]> {
    const response = await apiClient.get<Room[]>(ENDPOINTS.DISCOVERY.AVAILABLE_ROOMS, {
      params: filters,
      signal,
    });
    return response.data;
  },

  /** Landing: phòng nổi bật. */
  async getFeaturedRooms(signal?: AbortSignal): Promise<Room[]> {
    const response = await apiClient.get<Room[]>(ENDPOINTS.DISCOVERY.FEATURED_ROOMS, {
      signal,
    });
    return response.data;
  },

  /** Chi tiết phòng. Trả về null nếu 404. */
  async getRoomById(id: string, signal?: AbortSignal): Promise<Room | null> {
    try {
      const response = await apiClient.get<Room>(ENDPOINTS.DISCOVERY.ROOM_DETAIL(id), {
        signal,
      });
      return response.data;
    } catch (error) {
      if (extractStatusCode(error) === 404) {
        return null;
      }
      throw error;
    }
  },

  async getBuildings(signal?: AbortSignal): Promise<Building[]> {
    const response = await apiClient.get<Building[]>(ENDPOINTS.DISCOVERY.BUILDINGS, {
      signal,
    });
    return response.data;
  },
};

export const { getAvailableRooms, getFeaturedRooms, getRoomById, getBuildings } = roomsApi;
