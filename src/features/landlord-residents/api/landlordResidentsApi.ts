import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AddResidentToRoomInput,
  LandlordResidentsOverview,
  RemoveResidentInput,
} from '../types';

export const landlordResidentsApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<LandlordResidentsOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordResidentsOverview>>(
      ENDPOINTS.LANDLORD_RESIDENTS.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async addResident(
    input: AddResidentToRoomInput,
  ): Promise<ApiResponse<LandlordResidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordResidentsOverview>>(
      ENDPOINTS.LANDLORD_RESIDENTS.ADD_RESIDENT,
      input,
    );
    return response.data;
  },

  async removeResident(
    input: RemoveResidentInput,
  ): Promise<ApiResponse<LandlordResidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordResidentsOverview>>(
      ENDPOINTS.LANDLORD_RESIDENTS.REMOVE_RESIDENT(input.residentId),
      { reason: input.reason },
    );
    return response.data;
  },

  async remindCccd(residentId: string): Promise<ApiResponse<LandlordResidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordResidentsOverview>>(
      ENDPOINTS.LANDLORD_RESIDENTS.REMIND_CCCD(residentId),
    );
    return response.data;
  },

  async markRegistered(residentId: string): Promise<ApiResponse<LandlordResidentsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordResidentsOverview>>(
      ENDPOINTS.LANDLORD_RESIDENTS.MARK_REGISTERED(residentId),
    );
    return response.data;
  },
};
