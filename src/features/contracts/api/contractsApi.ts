import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_CONTRACTS } from '../services/mockData';
import { filterAndPaginateContracts } from '../utils/validation';
import type { ContractListQueryParams, ContractListResponse } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CONTRACTS_MOCK === 'true';

export const contractsApi = {
  /**
   * Lấy danh sách hợp đồng thuê phòng của người dùng hiện tại (lọc & phân trang)
   */
  async getContracts(params: ContractListQueryParams = {}): Promise<ContractListResponse> {
    if (useMock) {
      return filterAndPaginateContracts(MOCK_CONTRACTS, params);
    }

    const queryParams: Record<string, string | number> = {};
    if (params.page && params.page > 0) queryParams.page = params.page;
    if (params.limit && params.limit > 0) queryParams.limit = params.limit;
    if (params.status && params.status !== 'ALL') queryParams.status = params.status;
    if (params.search?.trim()) queryParams.search = params.search.trim();

    const response = await apiClient.get<ApiResponse<ContractListResponse>>(
      ENDPOINTS.CONTRACTS.LIST,
      { params: queryParams }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu danh sách hợp đồng.');
    }
    return response.data.data;
  },
};

export default contractsApi;
