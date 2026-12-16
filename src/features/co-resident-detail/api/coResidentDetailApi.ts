import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiError, ApiResponse } from '@/types/api.types';

import {
  MOCK_CO_RESIDENT_DETAIL,
  MOCK_CO_RESIDENT_DETAILS_BY_KEY,
} from '../services/mockData';
import type { CoResidentDetailOverview } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CO_RESIDENT_DETAIL_MOCK === 'true';

export const coResidentDetailApi = {
  getCoResidentDetail: async (
    contractId: string,
    residentId: string
  ): Promise<CoResidentDetailOverview> => {
    const cleanContractId = contractId.trim();
    const cleanResidentId = residentId.trim();

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const normalizedResident = cleanResidentId.toLowerCase();

      if (normalizedResident === 'forbidden') {
        const forbiddenError: ApiError = {
          statusCode: 403,
          message: 'Bạn không có quyền truy cập hồ sơ người ở cùng này.',
          timestamp: new Date().toISOString(),
        };
        throw forbiddenError;
      }

      const compositeKey = `${cleanContractId.toLowerCase()}:${normalizedResident}`;
      const matched = MOCK_CO_RESIDENT_DETAILS_BY_KEY[compositeKey];
      if (matched) {
        return {
          ...matched,
          contractId: cleanContractId || matched.contractId,
          resident: {
            ...matched.resident,
            id: cleanResidentId || matched.resident.id,
          },
        };
      }

      if (normalizedResident === 'co-res-001') {
        return {
          ...MOCK_CO_RESIDENT_DETAIL,
          contractId: cleanContractId || MOCK_CO_RESIDENT_DETAIL.contractId,
        };
      }

      const notFoundError: ApiError = {
        statusCode: 404,
        message: 'Không tìm thấy hồ sơ người ở cùng thuộc hợp đồng này.',
        timestamp: new Date().toISOString(),
      };
      throw notFoundError;
    }

    const response = await apiClient.get<ApiResponse<CoResidentDetailOverview>>(
      ENDPOINTS.CO_RESIDENTS.DETAIL_BY_CONTRACT(cleanContractId, cleanResidentId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin chi tiết người ở cùng hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default coResidentDetailApi;
