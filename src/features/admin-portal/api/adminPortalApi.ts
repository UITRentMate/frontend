import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AdminAuditActorProfile,
  AdminAuditLogDetailRecord,
  AdminComplaintActionInput,
  AdminComplaintRecord,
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

  async getComplaints(signal?: AbortSignal): Promise<ApiResponse<AdminComplaintRecord[]>> {
    const response = await apiClient.get<ApiResponse<AdminComplaintRecord[]>>(
      ENDPOINTS.ADMIN_PORTAL.COMPLAINTS,
      { signal },
    );
    return response.data;
  },

  async getComplaintDetail(
    complaintId: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<AdminComplaintRecord>> {
    const response = await apiClient.get<ApiResponse<AdminComplaintRecord>>(
      ENDPOINTS.ADMIN_PORTAL.COMPLAINT_DETAIL(complaintId),
      { signal },
    );
    return response.data;
  },

  async resolveComplaint(
    input: AdminComplaintActionInput,
  ): Promise<ApiResponse<AdminComplaintRecord>> {
    const response = await apiClient.post<ApiResponse<AdminComplaintRecord>>(
      ENDPOINTS.ADMIN_PORTAL.COMPLAINT_RESOLVE(input.complaintId),
      input,
    );
    return response.data;
  },

  async getAuditLogs(
    signal?: AbortSignal,
  ): Promise<ApiResponse<AdminAuditLogDetailRecord[]>> {
    const response = await apiClient.get<ApiResponse<AdminAuditLogDetailRecord[]>>(
      ENDPOINTS.ADMIN_PORTAL.AUDIT_LOGS,
      { signal },
    );
    return response.data;
  },

  async getAuditActorDetail(
    actorId: string,
    signal?: AbortSignal,
  ): Promise<
    ApiResponse<{
      profile: AdminAuditActorProfile;
      activities: AdminAuditLogDetailRecord[];
    }>
  > {
    const response = await apiClient.get<
      ApiResponse<{
        profile: AdminAuditActorProfile;
        activities: AdminAuditLogDetailRecord[];
      }>
    >(ENDPOINTS.ADMIN_PORTAL.AUDIT_ACTOR_DETAIL(actorId), { signal });
    return response.data;
  },
};
