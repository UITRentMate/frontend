import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CreatePropertyRequest,
  LandlordPropertiesQueryParams,
  LandlordPropertyDetailResponse,
  PaginatedLandlordPropertiesResponse,
  PublicPropertyDetailResponse,
  SuccessMessageResponse,
  UpdatePropertyRequest,
} from '../types';
import {
  buildLandlordPropertiesParams,
  validatePropertyPayload,
} from '../utils/validation';

const PROPERTY_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  PROPERTY_NOT_FOUND: 'Khu trọ không tồn tại hoặc bạn không có quyền truy cập.',
  CONFLICT:
    'Không thể lưu trữ khu trọ khi vẫn còn phòng đang thuê, đang giữ cọc hoặc có hợp đồng hiệu lực.',
  FORBIDDEN: 'Bạn không có quyền quản lý khu trọ này.',
  VALIDATION_ERROR: 'Dữ liệu khu trọ không hợp lệ.',
};

function assertPropertyId(propertyId: string): string {
  return assertUuid(propertyId, 'Mã khu trọ');
}

export const landlordPropertiesApi = {
  /**
   * POST /api/v1/landlord/properties
   */
  async create(
    payload: CreatePropertyRequest,
  ): Promise<LandlordPropertyDetailResponse> {
    const validationError = validatePropertyPayload(payload);
    if (validationError) throw new Error(validationError);

    try {
      const response = await apiClient.post<LandlordPropertyDetailResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.CREATE,
        {
          ...payload,
          name: payload.name.trim(),
          address: payload.address.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể tạo khu trọ mới.',
      );
    }
  },

  /**
   * GET /api/v1/landlord/properties
   */
  async list(
    params?: LandlordPropertiesQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedLandlordPropertiesResponse> {
    const query = buildLandlordPropertiesParams(params);
    try {
      const response =
        await apiClient.get<PaginatedLandlordPropertiesResponse>(
          ENDPOINTS.LANDLORD_PROPERTIES.LIST,
          { params: query, signal },
        );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể tải danh sách khu trọ.',
      );
    }
  },

  /**
   * GET /api/v1/landlord/properties/{propertyId}
   */
  async getDetail(
    propertyId: string,
    signal?: AbortSignal,
  ): Promise<LandlordPropertyDetailResponse> {
    const id = assertPropertyId(propertyId);
    try {
      const response = await apiClient.get<LandlordPropertyDetailResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể tải chi tiết khu trọ.',
      );
    }
  },

  /**
   * PUT /api/v1/landlord/properties/{propertyId}
   */
  async update(
    propertyId: string,
    payload: UpdatePropertyRequest,
  ): Promise<LandlordPropertyDetailResponse> {
    const id = assertPropertyId(propertyId);
    const validationError = validatePropertyPayload(payload);
    if (validationError) throw new Error(validationError);

    try {
      const response = await apiClient.put<LandlordPropertyDetailResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.UPDATE(id),
        {
          ...payload,
          name: payload.name.trim(),
          address: payload.address.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể cập nhật thông tin khu trọ.',
      );
    }
  },

  /**
   * PATCH /api/v1/landlord/properties/{propertyId}/archive
   */
  async archive(propertyId: string): Promise<SuccessMessageResponse> {
    const id = assertPropertyId(propertyId);
    try {
      const response = await apiClient.patch<SuccessMessageResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.ARCHIVE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể lưu trữ khu trọ.',
      );
    }
  },

  /**
   * PATCH /api/v1/landlord/properties/{propertyId}/unarchive
   */
  async unarchive(propertyId: string): Promise<SuccessMessageResponse> {
    const id = assertPropertyId(propertyId);
    try {
      const response = await apiClient.patch<SuccessMessageResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.UNARCHIVE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        {
          ...PROPERTY_ERROR_MESSAGES,
          CONFLICT: 'Chỉ có thể khôi phục khu trọ đang ở trạng thái lưu trữ.',
        },
        'Không thể khôi phục khu trọ.',
      );
    }
  },

  /**
   * GET /api/v1/properties/{propertyId} (Public, no Bearer required)
   */
  async getPublicDetail(
    propertyId: string,
    signal?: AbortSignal,
  ): Promise<PublicPropertyDetailResponse> {
    const id = assertPropertyId(propertyId);
    try {
      const response = await apiClient.get<PublicPropertyDetailResponse>(
        ENDPOINTS.LANDLORD_PROPERTIES.PUBLIC_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PROPERTY_ERROR_MESSAGES,
        'Không thể tải thông tin công khai của khu trọ.',
      );
    }
  },
};

export default landlordPropertiesApi;
