import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_BOOKING_DETAIL } from '../services/mockData';
import type {
  BookingDetailData,
  InitiateDepositPayload,
  InitiateDepositResponse,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_BOOKING_DETAIL_MOCK === 'true';

export const bookingDetailApi = {
  /**
   * Lấy thông tin chi tiết đặt phòng và trạng thái tiền cọc theo roomId
   */
  async getBookingDetail(roomId: string): Promise<BookingDetailData> {
    if (useMock) {
      return {
        ...MOCK_BOOKING_DETAIL,
        room: { ...MOCK_BOOKING_DETAIL.room, id: roomId },
      };
    }
    const response = await apiClient.get<ApiResponse<BookingDetailData>>(
      ENDPOINTS.BOOKING_DETAIL.DETAIL(roomId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu chi tiết đặt phòng.');
    }
    return response.data.data;
  },

  /**
   * Khởi tạo giao dịch thanh toán tiền cọc giữ phòng (C02)
   */
  async initiateDepositPayment(
    payload: InitiateDepositPayload
  ): Promise<InitiateDepositResponse> {
    if (useMock) {
      const txCode = `RM-DEP-${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        transactionCode: txCode,
        status: 'AWAITING_PAYMENT',
        statusLabel: 'Đã tạo mã giao dịch — Chờ quét thanh toán',
        recordedAtLabel: 'Đang chờ xác nhận từ cổng VNPay/MoMo',
        message: `Đã khởi tạo giao dịch thanh toán cọc ${txCode}. Cổng thanh toán trực tuyến [C02] sẽ mở ở bước tiếp theo.`,
      };
    }
    const response = await apiClient.post<ApiResponse<InitiateDepositResponse>>(
      ENDPOINTS.BOOKING_DETAIL.INITIATE_PAYMENT,
      payload
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Phản hồi khởi tạo thanh toán không hợp lệ.');
    }
    return response.data.data;
  },
};

export default bookingDetailApi;
