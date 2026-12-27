import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
  LandlordIncidentsOverview,
} from '../types';

export const landlordIncidentsApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async createIncident(
    input: CreateLandlordIncidentInput,
  ): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.CREATE,
      input,
    );
    return response.data;
  },

  async intakeIncident(
    input: IntakeIncidentInput,
  ): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.INTAKE(input.ticketId),
      input,
    );
    return response.data;
  },

  async completeIncident(
    input: CompleteIncidentInput,
  ): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.COMPLETE(input.ticketId),
      input,
    );
    return response.data;
  },

  async remindAcceptance(ticketId: string): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.REMIND_ACCEPTANCE(ticketId),
    );
    return response.data;
  },

  async closeBySla(ticketId: string): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.CLOSE_SLA(ticketId),
    );
    return response.data;
  },

  async addTechnician(
    input: AddTechnicianInput,
  ): Promise<ApiResponse<LandlordIncidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordIncidentsOverview>>(
      ENDPOINTS.LANDLORD_INCIDENTS.TECHNICIANS,
      input,
    );
    return response.data;
  },
};
