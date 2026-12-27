import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_COMPLAINTS } from '../services/mockData';
import {
  MAX_COMPLAINTS_PAGE_SIZE,
  filterAndPaginateComplaints,
  isValidComplaintStatusFilter,
  normalizeComplaintSearch,
} from '../utils/validation';
import type { ComplaintListQueryParams, ComplaintListResponse } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_COMPLAINTS_MOCK === 'true';

export const complaintsApi = {
  async getComplaints(params: ComplaintListQueryParams = {}): Promise<ComplaintListResponse> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return filterAndPaginateComplaints(MOCK_COMPLAINTS, params);
    }

    const queryParams: Record<string, string | number> = {};
    if (typeof params.page === 'number' && Number.isFinite(params.page) && params.page >= 1) {
      queryParams.page = Math.floor(params.page);
    }
    if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit >= 1) {
      queryParams.limit = Math.min(Math.floor(params.limit), MAX_COMPLAINTS_PAGE_SIZE);
    }
    if (params.status && params.status !== 'ALL' && isValidComplaintStatusFilter(params.status)) {
      queryParams.status = params.status;
    }
    const cleanSearch = normalizeComplaintSearch(params.search || '');
    if (cleanSearch) {
      queryParams.search = cleanSearch;
    }

    const response = await apiClient.get<ApiResponse<ComplaintListResponse>>(
      ENDPOINTS.COMPLAINTS.LIST,
      { params: queryParams }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu danh sách khiếu nại hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default complaintsApi;
