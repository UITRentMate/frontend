import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_INCIDENTS } from '../services/mockData';
import {
  MAX_INCIDENTS_PAGE_SIZE,
  filterAndPaginateIncidents,
  isValidIncidentStatusFilter,
  normalizeIncidentSearch,
} from '../utils/validation';
import type { IncidentListQueryParams, IncidentListResponse } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_INCIDENTS_MOCK === 'true';

export const incidentsApi = {
  async getIncidents(params: IncidentListQueryParams = {}): Promise<IncidentListResponse> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return filterAndPaginateIncidents(MOCK_INCIDENTS, params);
    }

    const queryParams: Record<string, string | number> = {};
    if (typeof params.page === 'number' && Number.isFinite(params.page) && params.page > 0) {
      queryParams.page = Math.floor(params.page);
    }
    if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0) {
      queryParams.limit = Math.min(Math.floor(params.limit), MAX_INCIDENTS_PAGE_SIZE);
    }
    if (params.status && params.status !== 'ALL' && isValidIncidentStatusFilter(params.status)) {
      queryParams.status = params.status;
    }
    const cleanSearch = normalizeIncidentSearch(params.search || '');
    if (cleanSearch) {
      queryParams.search = cleanSearch;
    }

    const response = await apiClient.get<ApiResponse<IncidentListResponse>>(
      ENDPOINTS.INCIDENTS.LIST,
      { params: queryParams }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu danh sách sự cố hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default incidentsApi;
