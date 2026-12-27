import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_CONTRACT_DETAIL, MOCK_CONTRACT_DETAILS_BY_ID } from '../services/mockData';
import type { ContractDetail } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CONTRACT_DETAIL_MOCK === 'true';

export const contractDetailApi = {
  getContractDetail: async (contractId: string): Promise<ContractDetail> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const cleanId = contractId.trim();
      const normalizedKey = cleanId.toLowerCase();
      const matched = MOCK_CONTRACT_DETAILS_BY_ID[normalizedKey] ?? MOCK_CONTRACT_DETAIL;
      return {
        ...matched,
        id: cleanId || matched.id,
      };
    }

    const response = await apiClient.get<ApiResponse<ContractDetail>>(
      ENDPOINTS.CONTRACT_DETAIL.DETAIL(contractId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin chi tiết hợp đồng hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default contractDetailApi;
