import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_BOOKING_CONFIRMATION } from '../services/mockData';
import type {
  BookingConfirmationData,
  ConfirmBookingPayload,
  ConfirmBookingResponse,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_BOOKING_CONFIRMATION_MOCK === 'true';

export const bookingConfirmationApi = {
  /**
   * Lấy thông tin chi tiết xác nhận đặt phòng và giữ chỗ cọc theo roomId
   */
  async getBookingConfirmation(roomId: string): Promise<BookingConfirmationData> {
    if (useMock) {
      return {
        ...MOCK_BOOKING_CONFIRMATION,
        room: { ...MOCK_BOOKING_CONFIRMATION.room, id: roomId },
      };
    }
    const response = await apiClient.get<ApiResponse<BookingConfirmationData>>(
      ENDPOINTS.BOOKING_CONFIRMATION.DETAIL(roomId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không tìm thấy dữ liệu xác nhận đặt phòng.');
    }
    return response.data.data;
  },

  /**
   * Xác nhận điều khoản giữ chỗ và khởi tạo bước thanh toán tiền cọc
   */
  async confirmRoomBooking(payload: ConfirmBookingPayload): Promise<ConfirmBookingResponse> {
    if (useMock) {
      return {
        confirmationId: `BC-${Date.now()}`,
        bookingCode: `COC-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'AWAITING_DEPOSIT',
        depositAmount: payload.depositAmount,
        holdDeadline: MOCK_BOOKING_CONFIRMATION.depositHold.holdDeadline,
        message:
          'Đã ghi nhận xác nhận đặt phòng. Vui lòng hoàn tất thanh toán tiền cọc trước thời hạn giữ chỗ.',
        createdAt: new Date().toISOString(),
      };
    }
    const response = await apiClient.post<ApiResponse<ConfirmBookingResponse>>(
      ENDPOINTS.BOOKING_CONFIRMATION.CONFIRM,
      payload
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Phản hồi xác nhận đặt phòng không hợp lệ.');
    }
    return response.data.data;
  },
};

export default bookingConfirmationApi;
