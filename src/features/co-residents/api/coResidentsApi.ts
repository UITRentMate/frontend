import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import {
  MOCK_CO_RESIDENTS_BY_CONTRACT_ID,
  MOCK_CO_RESIDENTS_OVERVIEW,
} from '../services/mockData';
import type { ContractCoResidentsOverview } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CO_RESIDENTS_MOCK === 'true';

export const coResidentsApi = {
  getCoResidentsByContract: async (contractId: string): Promise<ContractCoResidentsOverview> => {
    const cleanId = contractId.trim();

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const normalizedKey = cleanId.toLowerCase();
      const matched =
        MOCK_CO_RESIDENTS_BY_CONTRACT_ID[normalizedKey] ?? MOCK_CO_RESIDENTS_OVERVIEW;
      return {
        ...matched,
        contractId: cleanId || matched.contractId,
      };
    }

    const response = await apiClient.get<ApiResponse<ContractCoResidentsOverview>>(
      ENDPOINTS.CO_RESIDENTS.LIST_BY_CONTRACT(cleanId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được dữ liệu danh sách người ở cùng hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default coResidentsApi;
