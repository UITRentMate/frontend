import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  ConfirmAppointmentInput,
  CreateExternalAppointmentInput,
  LandlordAppointmentsOverview,
  RejectActionInput,
  RescheduleAppointmentInput,
} from '../types';

export const landlordAppointmentsApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async approveRentalRequest(requestId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.APPROVE_REQUEST(requestId),
    );
    return response.data;
  },

  async rejectRentalRequest(
    input: RejectActionInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.REJECT_REQUEST(input.targetId),
      { reason: input.reason },
    );
    return response.data;
  },

  async sendDepositReminder(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.SEND_DEPOSIT_REMINDER(holdId),
    );
    return response.data;
  },

  async confirmDepositPayment(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.CONFIRM_DEPOSIT_PAYMENT(holdId),
    );
    return response.data;
  },

  async cancelDepositHold(
    input: RejectActionInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.CANCEL_DEPOSIT_HOLD(input.targetId),
      { reason: input.reason },
    );
    return response.data;
  },

  async activateContract(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.ACTIVATE_CONTRACT(holdId),
    );
    return response.data;
  },

  async createExternalAppointment(
    input: CreateExternalAppointmentInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.CREATE_APPOINTMENT,
      input,
    );
    return response.data;
  },

  async confirmAppointment(
    input: ConfirmAppointmentInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.CONFIRM_APPOINTMENT(input.appointmentId),
      { slotId: input.slotId },
    );
    return response.data;
  },

  async rescheduleAppointment(
    input: RescheduleAppointmentInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.patch<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.RESCHEDULE_APPOINTMENT(input.appointmentId),
      {
        scheduledDateIso: input.scheduledDateIso,
        scheduledTime24: input.scheduledTime24,
        note: input.note,
      },
    );
    return response.data;
  },

  async completeAppointment(
    appointmentId: string,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.COMPLETE_APPOINTMENT(appointmentId),
    );
    return response.data;
  },

  async cancelAppointment(
    input: RejectActionInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordAppointmentsOverview>>(
      ENDPOINTS.LANDLORD_APPOINTMENTS.CANCEL_APPOINTMENT(input.targetId),
      { reason: input.reason },
    );
    return response.data;
  },
};
