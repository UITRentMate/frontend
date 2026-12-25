import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import { mapContractApiError } from '@/utils/contractValidators';

import type { AmenitiesListResponse, AmenityItem, AmenityScope } from '../types';
import { buildAmenitiesParams } from '../utils/validation';

const AMENITY_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  VALIDATION_ERROR: 'Tham số lọc tiện ích không hợp lệ.',
};

export const amenitiesApi = {
  async list(scope?: AmenityScope, signal?: AbortSignal): Promise<AmenityItem[]> {
    const params = buildAmenitiesParams(scope);
    try {
      const response = await apiClient.get<AmenitiesListResponse>(ENDPOINTS.AMENITIES.LIST, {
        params,
        signal,
      });
      return Array.isArray(response.data?.items) ? response.data.items : [];
    } catch (error) {
      throw mapContractApiError(
        error,
        AMENITY_ERROR_MESSAGES,
        'Không thể tải danh mục tiện ích.',
      );
    }
  },
};

export default amenitiesApi;
