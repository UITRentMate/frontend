import { readMockRoommateProfile, writeMockRoommateProfile } from '../services/roommateProfileMock';
import type { RoommateProfileForm } from '../types';
import { createRoommateApiError, roommatesApi } from './roommatesApi';

export const roommateProfileApi = {
  async get(userId: string, signal?: AbortSignal): Promise<RoommateProfileForm | null> {
    if (!roommatesApi.isMock) {
      throw createRoommateApiError(503, 'Hồ sơ tìm người ở ghép hiện có trong chế độ demo.');
    }
    signal?.throwIfAborted();
    await new Promise((resolve) => setTimeout(resolve, 300));
    signal?.throwIfAborted();
    return readMockRoommateProfile(userId);
  },

  async save(userId: string, profile: RoommateProfileForm): Promise<RoommateProfileForm> {
    if (!roommatesApi.isMock) {
      throw createRoommateApiError(503, 'Hồ sơ tìm người ở ghép hiện có trong chế độ demo.');
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    return writeMockRoommateProfile(userId, profile);
  },
};
