import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiError, ApiResponse } from '@/types/api.types';

import {
  getMockRoommateProfileDetails,
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
} from '../services/mockData';
import { readMockRoommateSearchProfile } from '../services/roommateProfileMock';
import {
  filterAndSortRoommates,
  normalizeRoommateListResponse,
  normalizeRoommateQueryParams,
} from '../utils/validation';
import type {
  RoommateConnectionResponse,
  RoommateDetail,
  RoommateFilterValues,
  RoommateListQueryParams,
  RoommateListResponse,
  RoommateMyProfile,
} from '../types';

const mockFlag = import.meta.env.VITE_ROOMMATES_MOCK;
const useMock = mockFlag === 'true' || (import.meta.env.DEV && mockFlag !== 'false');

const mockSentConnections = new Map<string, Set<string>>();
const mockGroupInvitations = new Map<string, Set<string>>();
const mockProfiles = new Map<string, RoommateMyProfile>();

const DETAIL_UNAVAILABLE: ApiError = {
  statusCode: 503,
  message: 'Trang chi tiết hồ sơ hiện chỉ có dữ liệu demo.',
};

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
        readMockRoommateSearchProfile(userId) ?? mockProfiles.get(userId) ?? MOCK_ROOMMATE_MY_PROFILE,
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

  async getRoommateDetail(candidateId: string, userId: string): Promise<RoommateDetail | null> {
    if (!useMock) throw DETAIL_UNAVAILABLE;

    await new Promise((resolve) => setTimeout(resolve, 300));
    const candidate = MOCK_ROOMMATE_CANDIDATES.find((item) => item.id === candidateId);
    if (!candidate) return null;

    return structuredClone({
      ...getMockRoommateProfileDetails(candidate),
      candidate: {
        ...candidate,
        connectionSent: candidate.connectionSent ||
          (mockSentConnections.get(userId)?.has(candidateId) ?? false),
      },
      groupInvitationSent: mockGroupInvitations.get(userId)?.has(candidateId) ?? false,
    });
  },

  async inviteToRoommateGroup(candidateId: string, userId: string): Promise<void> {
    if (!useMock) throw DETAIL_UNAVAILABLE;

    await new Promise((resolve) => setTimeout(resolve, 300));
    if (!MOCK_ROOMMATE_CANDIDATES.some((item) => item.id === candidateId)) {
      throw { statusCode: 404, message: 'Không tìm thấy ứng viên.' } satisfies ApiError;
    }

    const invitations = mockGroupInvitations.get(userId) ?? new Set<string>();
    if (invitations.has(candidateId)) {
      throw { statusCode: 409, message: 'Bạn đã mời ứng viên này tham gia nhóm.' } satisfies ApiError;
    }

    invitations.add(candidateId);
    mockGroupInvitations.set(userId, invitations);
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
