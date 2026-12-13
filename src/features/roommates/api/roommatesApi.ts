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

const useMock = import.meta.env.DEV && import.meta.env.VITE_ROOMMATES_MOCK === 'true';

const mockSentConnections = new Map<string, Set<string>>();
const mockGroupInvitations = new Map<string, Set<string>>();
const mockProfiles = new Map<string, RoommateMyProfile>();

export function createRoommateApiError(statusCode: number, message: string): ApiError & Error {
  return Object.assign(new Error(message), { statusCode, name: 'ApiError' });
}

function unwrapPayload<Data>(body: Data | ApiResponse<Data> | null | undefined): unknown {
  if (!body || typeof body !== 'object') return undefined;
  return 'data' in body ? body.data : body;
}

function normalizeConnectionResponse(raw: unknown): RoommateConnectionResponse {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Không nhận được phản hồi hợp lệ khi gửi lời mời kết nối.');
  }
  const record = raw as Record<string, unknown>;
  if (typeof record.candidateId !== 'string' || !record.candidateId.trim() || typeof record.connectionSent !== 'boolean') {
    throw new Error('Phản hồi gửi lời mời kết nối không hợp lệ.');
  }
  return {
    candidateId: record.candidateId.trim(),
    connectionSent: record.connectionSent,
    sentAt: typeof record.sentAt === 'string' && record.sentAt ? record.sentAt : new Date().toISOString(),
  };
}

/**
 * Resets in-memory mock state for roommate profiles, sent connections, and group invitations (test helper).
 */
export function resetRoommatesMock(): void {
  mockSentConnections.clear();
  mockGroupInvitations.clear();
  mockProfiles.clear();
}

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
    userId = 'anonymous',
    signal?: AbortSignal
  ): Promise<RoommateListResponse> {
    const normalized = normalizeRoommateQueryParams(params);

    if (useMock) {
      signal?.throwIfAborted();
      await new Promise((resolve) => setTimeout(resolve, 200));
      signal?.throwIfAborted();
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

    const response = await apiClient.get<RoommateListResponse | ApiResponse<RoommateListResponse>>(
      ENDPOINTS.ROOMMATES.LIST,
      { params: queryParams, signal }
    );
    return normalizeRoommateListResponse(unwrapPayload(response.data));
  },

  async getRoommateDetail(
    candidateId: string,
    userId = 'anonymous',
    signal?: AbortSignal
  ): Promise<RoommateDetail | null> {
    if (!useMock) {
      throw createRoommateApiError(503, 'Trang chi tiết hồ sơ hiện chỉ có dữ liệu demo.');
    }

    signal?.throwIfAborted();
    await new Promise((resolve) => setTimeout(resolve, 300));
    signal?.throwIfAborted();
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

  async inviteToRoommateGroup(candidateId: string, userId = 'anonymous'): Promise<void> {
    if (!useMock) {
      throw createRoommateApiError(503, 'Trang chi tiết hồ sơ hiện chỉ có dữ liệu demo.');
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    if (!MOCK_ROOMMATE_CANDIDATES.some((item) => item.id === candidateId)) {
      throw createRoommateApiError(404, 'Không tìm thấy ứng viên.');
    }

    const invitations = mockGroupInvitations.get(userId) ?? new Set<string>();
    if (invitations.has(candidateId)) {
      throw createRoommateApiError(409, 'Bạn đã mời ứng viên này tham gia nhóm.');
    }

    invitations.add(candidateId);
    mockGroupInvitations.set(userId, invitations);
  },

  /** Sends a connection invitation to a compatible roommate candidate. */
  async sendConnection(candidateId: string, userId = 'anonymous'): Promise<RoommateConnectionResponse> {
    const cleanId = sanitizeCandidateId(candidateId);
    if (!cleanId) {
      throw createRoommateApiError(400, 'Mã ứng viên không hợp lệ.');
    }

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const exists = MOCK_ROOMMATE_CANDIDATES.some((item) => item.id === cleanId);
      if (!exists) {
        throw createRoommateApiError(404, 'Không tìm thấy ứng viên phù hợp.');
      }
      const sentConnections = mockSentConnections.get(userId) ?? new Set<string>();
      if (sentConnections.has(cleanId)) {
        throw createRoommateApiError(
          409,
          'Bạn đã gửi lời mời kết nối đến ứng viên này trước đó.'
        );
      }
      sentConnections.add(cleanId);
      mockSentConnections.set(userId, sentConnections);
      return {
        candidateId: cleanId,
        connectionSent: true,
        sentAt: new Date().toISOString(),
      };
    }

    const response = await apiClient.post<RoommateConnectionResponse | ApiResponse<RoommateConnectionResponse>>(
      ENDPOINTS.ROOMMATES.CONNECT(cleanId)
    );
    return normalizeConnectionResponse(unwrapPayload(response.data));
  },
};

export default roommatesApi;
