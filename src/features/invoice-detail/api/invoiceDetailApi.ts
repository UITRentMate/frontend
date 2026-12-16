import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_INVOICE_DETAILS_BY_ID } from '../services/mockData';
import type { InvoiceDetail } from '../types';

const useMock =
  import.meta.env.DEV &&
  (import.meta.env.VITE_INVOICE_DETAIL_MOCK === 'true' ||
    (import.meta.env.VITE_INVOICE_DETAIL_MOCK !== 'false' &&
      import.meta.env.VITE_INVOICES_MOCK === 'true'));

export const invoiceDetailApi = {
  async getInvoiceDetail(invoiceId: string): Promise<InvoiceDetail> {
    const cleanId = invoiceId.trim();
    if (!cleanId) {
      throw {
        statusCode: 400,
        message: 'Mã định danh hóa đơn không hợp lệ.',
      };
    }

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const matched = MOCK_INVOICE_DETAILS_BY_ID[cleanId.toLowerCase()];
      if (!matched) {
        throw {
          statusCode: 404,
          message: 'Không tìm thấy hóa đơn hoặc bạn không có quyền truy cập hóa đơn này.',
        };
      }
      return matched;
    }

    const response = await apiClient.get<ApiResponse<InvoiceDetail>>(
      ENDPOINTS.INVOICES.DETAIL(cleanId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin chi tiết hóa đơn hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default invoiceDetailApi;
