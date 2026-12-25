import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CancelViewingAppointmentRequest,
  CancelViewingAppointmentResponse,
  CompleteViewingAppointmentResponse,
  ConfirmViewingAppointmentRequest,
  ConfirmViewingAppointmentResponse,
  CreateExternalViewingAppointmentRequest,
  CreateExternalViewingAppointmentResponse,
  CreateViewingAppointmentRequest,
  CreateViewingAppointmentResponse,
  RejectViewingAppointmentRequest,
  RejectViewingAppointmentResponse,
  RescheduleViewingAppointmentRequest,
  RescheduleViewingAppointmentResponse,
  ViewingAppointmentDetailResponse,
  ViewingAppointmentListResponse,
  ViewingAppointmentsQueryParams,
} from '../types';
import {
  buildViewingAppointmentsParams,
  validateCreateViewingAppointment,
  validateExternalViewingAppointment,
  validateRescheduleViewingAppointment,
  validateViewingReason,
} from '../utils/validation';

const VIEWING_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  DUPLICATE_APPOINTMENT:
    'Bạn đã có một lịch hẹn xem phòng đang chờ xử lý cho phòng trọ này.',
  SLOT_CONFLICT:
    'Khung giờ này đã bị trùng với một lịch hẹn khác đã xác nhận cho phòng này.',
  CANCELLATION_CUTOFF_EXCEEDED:
    'Không thể hủy lịch hẹn đã xác nhận khi đã đến hoặc qua giờ hẹn.',
  ROOM_NOT_FOUND:
    'Phòng trọ không tồn tại hoặc không khả dụng để đặt lịch xem phòng.',
  APPOINTMENT_NOT_FOUND:
    'Lịch hẹn không tồn tại hoặc bạn không có quyền truy cập.',
  CONFLICT: 'Trạng thái lịch hẹn hiện tại không cho phép thực hiện thao tác này.',
  VALIDATION_ERROR: 'Dữ liệu lịch hẹn không hợp lệ.',
};

export const viewingAppointmentsApi = {
  async create(
    payload: CreateViewingAppointmentRequest,
  ): Promise<CreateViewingAppointmentResponse> {
    const err = validateCreateViewingAppointment(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<CreateViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.CREATE,
        {
          roomId: payload.roomId.trim(),
          proposedSlots: payload.proposedSlots,
          ...(payload.contactPhone ? { contactPhone: payload.contactPhone.trim() } : {}),
          ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể tạo lịch hẹn xem phòng.');
    }
  },

  async list(
    params?: ViewingAppointmentsQueryParams,
    signal?: AbortSignal,
  ): Promise<ViewingAppointmentListResponse> {
    const query = buildViewingAppointmentsParams(params);
    try {
      const response = await apiClient.get<ViewingAppointmentListResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể tải danh sách lịch hẹn.');
    }
  },

  async getDetail(
    appointmentId: string,
    signal?: AbortSignal,
  ): Promise<ViewingAppointmentDetailResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    try {
      const response = await apiClient.get<ViewingAppointmentDetailResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể tải chi tiết lịch hẹn.');
    }
  },

  async createExternal(
    payload: CreateExternalViewingAppointmentRequest,
  ): Promise<CreateExternalViewingAppointmentResponse> {
    const err = validateExternalViewingAppointment(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<CreateExternalViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.CREATE_EXTERNAL,
        {
          roomId: payload.roomId.trim(),
          guestName: payload.guestName.trim(),
          contactPhone: payload.contactPhone.trim(),
          slotStartAt: payload.slotStartAt,
          ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể tạo lịch hẹn khách ngoài.');
    }
  },

  async reschedule(
    appointmentId: string,
    payload: RescheduleViewingAppointmentRequest,
  ): Promise<RescheduleViewingAppointmentResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    const err = validateRescheduleViewingAppointment(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RescheduleViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.RESCHEDULE(id),
        {
          slotStartAt: payload.slotStartAt,
          ...(payload.note !== undefined ? { note: payload.note ? payload.note.trim() : null } : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể dời lịch hẹn xem phòng.');
    }
  },

  async complete(
    appointmentId: string,
  ): Promise<CompleteViewingAppointmentResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    try {
      const response = await apiClient.patch<CompleteViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.COMPLETE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể hoàn tất lịch hẹn xem phòng.');
    }
  },

  async confirm(
    appointmentId: string,
    payload: ConfirmViewingAppointmentRequest,
  ): Promise<ConfirmViewingAppointmentResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    const slotId = assertUuid(payload.selectedSlotId, 'Mã khung giờ');
    try {
      const response = await apiClient.patch<ConfirmViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.CONFIRM(id),
        { selectedSlotId: slotId },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể xác nhận lịch hẹn.');
    }
  },

  async reject(
    appointmentId: string,
    payload: RejectViewingAppointmentRequest,
  ): Promise<RejectViewingAppointmentResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    const err = validateViewingReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RejectViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.REJECT(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể từ chối lịch hẹn.');
    }
  },

  async cancel(
    appointmentId: string,
    payload: CancelViewingAppointmentRequest,
  ): Promise<CancelViewingAppointmentResponse> {
    const id = assertUuid(appointmentId, 'Mã lịch hẹn');
    const err = validateViewingReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<CancelViewingAppointmentResponse>(
        ENDPOINTS.VIEWING_APPOINTMENTS.CANCEL(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, VIEWING_ERROR_MESSAGES, 'Không thể hủy lịch hẹn.');
    }
  },
};

export default viewingAppointmentsApi;
