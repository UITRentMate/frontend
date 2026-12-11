import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import {
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
} from '../services/mockData';
import {
  filterAndSortRoommates,
  normalizeRoommateListResponse,
  normalizeRoommateQueryParams,
} from '../utils/validation';
import type {
  RoommateConnectionResponse,
  RoommateFilterValues,
  RoommateListQueryParams,
  RoommateListResponse,
  RoommateMyProfile,
} from '../types';

const mockFlag = import.meta.env.VITE_ROOMMATES_MOCK;
const useMock = mockFlag === 'true' || (import.meta.env.DEV && mockFlag !== 'false');

const mockSentConnections = new Map<string, Set<string>>();
const mockProfiles = new Map<string, RoommateMyProfile>();

function sanitizeCandidateId(rawId: string): string {
  if (typeof rawId !== 'string') return '';
  const cleaned = rawId
    .replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim()
    .slice(0, 100)
    .trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') return '';
  return cleaned;
}

/**
 * Roommates API service for searching compatible candidates and sending connection invitations.
 */
export const roommatesApi = {
  isMock: useMock,

  saveMockProfile(
    userId: string,
    defaultFilters: RoommateFilterValues,
    isMatchingEnabled: boolean
  ): RoommateMyProfile {
    const { gender, maxBudget, area, lifestyles } = normalizeRoommateQueryParams(defaultFilters);
    const profile = {
      hasProfile: true,
      isMatchingEnabled,
      defaultFilters: { gender, maxBudget, area, lifestyles: [...lifestyles] },
    };
    mockProfiles.set(userId, profile);
    return structuredClone(profile);
  },

  /** Fetches paginated roommate candidates matching the applied filters and sort option. */
  async getRoommates(
    params: RoommateListQueryParams = {},
    userId = 'anonymous'
  ): Promise<RoommateListResponse> {
    const normalized = normalizeRoommateQueryParams(params);

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const response = filterAndSortRoommates(
        MOCK_ROOMMATE_CANDIDATES,
        mockProfiles.get(userId) ?? MOCK_ROOMMATE_MY_PROFILE,
        normalized
      );
      return structuredClone({
        ...response,
        items: response.items.map((item) => ({
          ...item,
          connectionSent: item.connectionSent || (mockSentConnections.get(userId)?.has(item.id) ?? false),
        })),
      });
    }

    const queryParams: Record<string, string | number> = {
      page: normalized.page,
      limit: normalized.limit,
      gender: normalized.gender,
      maxBudget: normalized.maxBudget,
      area: normalized.area,
      sort: normalized.sort,
    };
    if (normalized.search) queryParams.search = normalized.search;
    if (normalized.lifestyles.length > 0) {
      queryParams.lifestyles = normalized.lifestyles.join(',');
    }

    const response = await apiClient.get<ApiResponse<RoommateListResponse>>(
      ENDPOINTS.ROOMMATES.LIST,
      { params: queryParams }
    );
    return normalizeRoommateListResponse(response.data?.data);
  },

  /** Sends a connection invitation to a compatible roommate candidate. */
  async sendConnection(candidateId: string, userId = 'anonymous'): Promise<RoommateConnectionResponse> {
    const cleanId = sanitizeCandidateId(candidateId);
    if (!cleanId) {
      throw { statusCode: 400, message: 'Mã ứng viên không hợp lệ.' };
    }

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const exists = MOCK_ROOMMATE_CANDIDATES.some((item) => item.id === cleanId);
      if (!exists) {
        throw { statusCode: 404, message: 'Không tìm thấy ứng viên phù hợp.' };
      }
      const sentConnections = mockSentConnections.get(userId) ?? new Set<string>();
      if (sentConnections.has(cleanId)) {
        throw {
          statusCode: 409,
          message: 'Bạn đã gửi lời mời kết nối đến ứng viên này trước đó.',
        };
      }
      sentConnections.add(cleanId);
      mockSentConnections.set(userId, sentConnections);
      return {
        candidateId: cleanId,
        connectionSent: true,
        sentAt: new Date().toISOString(),
      };
    }

    const response = await apiClient.post<ApiResponse<RoommateConnectionResponse>>(
      ENDPOINTS.ROOMMATES.CONNECT(cleanId)
    );
    if (!response.data?.data) {
      throw new Error('Không nhận được phản hồi hợp lệ khi gửi lời mời kết nối.');
    }
    return response.data.data;
  },
};

export default roommatesApi;
