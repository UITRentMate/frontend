import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AdminListingModerationInput,
  AdminListingRecord,
  AdminListingReportReviewInput,
  AdminPortalOverview,
  AdminUserActionInput,
  AdminUserRecord,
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

  async getUsers(signal?: AbortSignal): Promise<ApiResponse<AdminUserRecord[]>> {
    const response = await apiClient.get<ApiResponse<AdminUserRecord[]>>(
      ENDPOINTS.ADMIN_PORTAL.USERS,
      { signal },
    );
    return response.data;
  },

  async getUserDetail(
    userId: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<AdminUserRecord>> {
    const response = await apiClient.get<ApiResponse<AdminUserRecord>>(
      ENDPOINTS.ADMIN_PORTAL.USER_DETAIL(userId),
      { signal },
    );
    return response.data;
  },

  async performUserAction(
    input: AdminUserActionInput,
  ): Promise<ApiResponse<AdminUserRecord>> {
    const response = await apiClient.post<ApiResponse<AdminUserRecord>>(
      ENDPOINTS.ADMIN_PORTAL.USER_ACTION(input.userId),
      input,
    );
    return response.data;
  },

  async getListings(signal?: AbortSignal): Promise<ApiResponse<AdminListingRecord[]>> {
    const response = await apiClient.get<ApiResponse<AdminListingRecord[]>>(
      ENDPOINTS.ADMIN_PORTAL.LISTINGS,
      { signal },
    );
    return response.data;
  },

  async getListingDetail(
    listingId: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<AdminListingRecord>> {
    const response = await apiClient.get<ApiResponse<AdminListingRecord>>(
      ENDPOINTS.ADMIN_PORTAL.LISTING_DETAIL(listingId),
      { signal },
    );
    return response.data;
  },

  async moderateListing(
    input: AdminListingModerationInput,
  ): Promise<ApiResponse<AdminListingRecord>> {
    const response = await apiClient.post<ApiResponse<AdminListingRecord>>(
      ENDPOINTS.ADMIN_PORTAL.LISTING_MODERATE(input.listingId),
      input,
    );
    return response.data;
  },

  async reviewListingReport(
    input: AdminListingReportReviewInput,
  ): Promise<ApiResponse<AdminListingRecord>> {
    const response = await apiClient.post<ApiResponse<AdminListingRecord>>(
      ENDPOINTS.ADMIN_PORTAL.LISTING_REVIEW_REPORT(input.listingId, input.reportId),
      input,
    );
    return response.data;
  },
};
