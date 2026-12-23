import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AdminPortalOverview,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from '../types';

export const adminPortalApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<AdminPortalOverview>> {
    const response = await apiClient.get<ApiResponse<AdminPortalOverview>>(
      ENDPOINTS.ADMIN_PORTAL.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async saveDraft(input: SaveKycDraftInput): Promise<ApiResponse<AdminPortalOverview>> {
    const response = await apiClient.post<ApiResponse<AdminPortalOverview>>(
      ENDPOINTS.ADMIN_PORTAL.SAVE_KYC_DRAFT(input.kycId),
      input,
    );
    return response.data;
  },

  async approveKyc(input: ApproveKycInput): Promise<ApiResponse<AdminPortalOverview>> {
    const response = await apiClient.post<ApiResponse<AdminPortalOverview>>(
      ENDPOINTS.ADMIN_PORTAL.APPROVE_KYC(input.kycId),
      input,
    );
    return response.data;
  },

  async rejectKyc(input: RejectKycInput): Promise<ApiResponse<AdminPortalOverview>> {
    const response = await apiClient.post<ApiResponse<AdminPortalOverview>>(
      ENDPOINTS.ADMIN_PORTAL.REJECT_KYC(input.kycId),
      input,
    );
    return response.data;
  },
};
