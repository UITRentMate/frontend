import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_DEPOSIT_PAYMENT_SUMMARY } from '../services/mockData';
import type {
  CreateDepositTransactionPayload,
  CreateDepositTransactionResponse,
  DepositPaymentSummary,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_DEPOSIT_PAYMENT_MOCK === 'true';

export const depositPaymentApi = {
  /**
   * Lấy thông tin tóm tắt giao dịch đặt cọc theo roomId
   */
  async getDepositPaymentSummary(roomId: string): Promise<DepositPaymentSummary> {
    if (useMock) {
      return { ...MOCK_DEPOSIT_PAYMENT_SUMMARY, roomId };
    }
    const response = await apiClient.get<ApiResponse<DepositPaymentSummary>>(
      ENDPOINTS.DEPOSIT_PAYMENT.SUMMARY(roomId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy thông tin giao dịch đặt cọc.');
    }
    return response.data.data;
  },

  /**
   * Khởi tạo giao dịch thanh toán tiền cọc qua cổng thanh toán đã chọn
   */
  async createDepositTransaction(
    payload: CreateDepositTransactionPayload
  ): Promise<CreateDepositTransactionResponse> {
    if (useMock) {
      const txCode = `${payload.gateway}-${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        transactionId: `TX-${Date.now()}`,
        transactionCode: txCode,
        gateway: payload.gateway,
        amount: payload.amount,
        sessionExpiresInMinutes: 15,
        status: 'PENDING_GATEWAY',
        message: `Đã khởi tạo phiên thanh toán qua ${payload.gateway}. Vui lòng hoàn tất giao dịch trong vòng 15 phút.`,
        createdAt: new Date().toISOString(),
      };
    }
    const response = await apiClient.post<ApiResponse<CreateDepositTransactionResponse>>(
      ENDPOINTS.DEPOSIT_PAYMENT.TRANSACTIONS,
      payload
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Phản hồi khởi tạo giao dịch thanh toán không hợp lệ.');
    }
    return response.data.data;
  },
};

export default depositPaymentApi;
