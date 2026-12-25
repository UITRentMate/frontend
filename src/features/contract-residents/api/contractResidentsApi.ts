import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuidV4,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  AcceptResidentInvitationResponse,
  ContractResidentsResponse,
  CreateResidentInvitationRequest,
  InvitationStatusActionResponse,
  PaginatedResidentInvitationsResponse,
  RemoveContractResidentResponse,
  ResidentInvitationCreatedResponse,
  ResidentInvitationsQueryParams,
} from '../types';
import {
  buildResidentInvitationsParams,
  validateResidentIdentifier,
} from '../utils/validation';

const RESIDENT_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  CONTRACT_NOT_FOUND:
    'Hợp đồng không tồn tại hoặc bạn không có quyền truy cập.',
  INVITATION_NOT_FOUND:
    'Lời mời ở cùng không tồn tại hoặc bạn không có quyền truy cập.',
  INVITEE_NOT_FOUND:
    'Không tìm thấy tài khoản RentMate tương ứng với email hoặc số điện thoại này.',
  INVITEE_NOT_ELIGIBLE:
    'Tài khoản được mời phải là người thuê (TENANT) đang hoạt động.',
  CONTRACT_NOT_ACTIVE:
    'Chỉ có thể thực hiện thao tác khi hợp đồng đang ở trạng thái ACTIVE.',
  ALREADY_PRIMARY_TENANT:
    'Không thể mời chính chủ hợp đồng của phòng này.',
  ALREADY_RESIDENT:
    'Người dùng này hiện đang là thành viên cư trú của hợp đồng.',
  INVITATION_ALREADY_PENDING:
    'Người dùng này đã có một lời mời ở cùng đang chờ phản hồi.',
  INVITATION_EXPIRED: 'Lời mời ở cùng đã hết hạn sau 72 giờ.',
  INVITATION_NOT_PENDING:
    'Lời mời không còn ở trạng thái chờ phản hồi (PENDING).',
  ROOM_CAPACITY_EXCEEDED:
    'Phòng đã đạt số lượng người ở tối đa theo quy định.',
  CANNOT_REMOVE_PRIMARY_TENANT:
    'Không thể gỡ Chủ hợp đồng khỏi danh sách cư trú.',
  RESIDENT_NOT_FOUND:
    'Người dùng không phải là người ở cùng đang cư trú của hợp đồng này.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Dữ liệu cư trú hoặc lời mời không hợp lệ.',
};

export const contractResidentsApi = {
  async getResidents(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<ContractResidentsResponse> {
    const id = assertUuidV4(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<ContractResidentsResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.LIST(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể tải danh sách thành viên cư trú.');
    }
  },

  async inviteResident(
    contractId: string,
    payload: CreateResidentInvitationRequest,
  ): Promise<ResidentInvitationCreatedResponse> {
    const id = assertUuidV4(contractId, 'Mã hợp đồng');
    const err = validateResidentIdentifier(payload.identifier);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<ResidentInvitationCreatedResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.INVITE(id),
        { identifier: payload.identifier.trim().toLowerCase() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể gửi lời mời ở cùng.');
    }
  },

  async listMyInvitations(
    params?: ResidentInvitationsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResidentInvitationsResponse> {
    const query = buildResidentInvitationsParams(params);
    try {
      const response = await apiClient.get<PaginatedResidentInvitationsResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.MY_INVITATIONS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể tải hộp thư lời mời ở cùng.');
    }
  },

  async acceptInvitation(
    invitationId: string,
  ): Promise<AcceptResidentInvitationResponse> {
    const id = assertUuidV4(invitationId, 'Mã lời mời');
    try {
      const response = await apiClient.patch<AcceptResidentInvitationResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.ACCEPT_INVITATION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể chấp nhận lời mời ở cùng.');
    }
  },

  async rejectInvitation(
    invitationId: string,
  ): Promise<InvitationStatusActionResponse> {
    const id = assertUuidV4(invitationId, 'Mã lời mời');
    try {
      const response = await apiClient.patch<InvitationStatusActionResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.REJECT_INVITATION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể từ chối lời mời ở cùng.');
    }
  },

  async cancelInvitation(
    invitationId: string,
  ): Promise<InvitationStatusActionResponse> {
    const id = assertUuidV4(invitationId, 'Mã lời mời');
    try {
      const response = await apiClient.patch<InvitationStatusActionResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.CANCEL_INVITATION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể thu hồi lời mời ở cùng.');
    }
  },

  async removeResident(
    contractId: string,
    userId: string,
  ): Promise<RemoveContractResidentResponse> {
    const validContractId = assertUuidV4(contractId, 'Mã hợp đồng');
    const validUserId = assertUuidV4(userId, 'Mã người dùng');
    try {
      const response = await apiClient.delete<RemoveContractResidentResponse>(
        ENDPOINTS.CONTRACT_RESIDENTS.REMOVE_RESIDENT(validContractId, validUserId),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RESIDENT_ERROR_MESSAGES, 'Không thể gỡ người ở cùng.');
    }
  },
};

export default contractResidentsApi;
