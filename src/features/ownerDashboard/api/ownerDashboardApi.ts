import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import { assertUuid, mapContractApiError } from '@/utils/contractValidators';

import type { LandlordDashboardData } from '../types';

const DASHBOARD_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  PROPERTY_NOT_FOUND: 'Không tìm thấy khu trọ hoặc bạn không có quyền truy cập.',
  FORBIDDEN: 'Bạn không có quyền truy cập bảng điều khiển chủ trọ.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Mã khu trọ lọc không hợp lệ.',
};

export const ownerDashboardApi = {
  async getOverview(
    propertyId?: string | null,
    signal?: AbortSignal,
  ): Promise<LandlordDashboardData> {
    const normalizedPropertyId = propertyId?.trim() || undefined;
    if (normalizedPropertyId) {
      assertUuid(normalizedPropertyId, 'Mã khu trọ');
    }
    try {
      const response = await apiClient.get<LandlordDashboardData>(
        ENDPOINTS.LANDLORD_DASHBOARD.OVERVIEW,
        {
          params: normalizedPropertyId ? { propertyId: normalizedPropertyId } : undefined,
          signal,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        DASHBOARD_ERROR_MESSAGES,
        'Không thể tải dữ liệu tổng quan chủ trọ.',
      );
    }
  },
};
