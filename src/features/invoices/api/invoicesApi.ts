import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';
import { isValidBillingMonth } from '@/utils';

import { MOCK_INVOICES } from '../services/mockData';
import {
  filterAndPaginateInvoices,
  isValidInvoiceStatusFilter,
} from '../utils/validation';
import type { InvoiceListQueryParams, InvoiceListResponse } from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_INVOICES_MOCK === 'true';

export const invoicesApi = {
  async getInvoices(params: InvoiceListQueryParams = {}): Promise<InvoiceListResponse> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return filterAndPaginateInvoices(MOCK_INVOICES, params);
    }

    const queryParams: Record<string, string | number> = {};
    if (params.page && params.page > 0) queryParams.page = params.page;
    if (params.limit && params.limit > 0) queryParams.limit = params.limit;
    if (params.contractId && params.contractId !== 'ALL') {
      queryParams.contractId = params.contractId.trim();
    }
    if (params.billingMonth && params.billingMonth !== 'ALL' && isValidBillingMonth(params.billingMonth)) {
      queryParams.billingMonth = params.billingMonth.trim();
    }
    if (params.status && params.status !== 'ALL' && isValidInvoiceStatusFilter(params.status)) {
      queryParams.status = params.status;
    }
    if (params.search?.trim()) {
      queryParams.search = params.search.trim();
    }

    const response = await apiClient.get<ApiResponse<InvoiceListResponse>>(
      ENDPOINTS.INVOICES.LIST,
      { params: queryParams }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu danh sách hóa đơn hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default invoicesApi;
