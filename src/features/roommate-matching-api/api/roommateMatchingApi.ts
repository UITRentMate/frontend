import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
  normalizeRoommateGroupCode,
} from '@/utils/contractValidators';

import type {
  CreateGroupInvitationRequest,
  CreateRoommateConnectionRequest,
  CreateRoommateGroupRequest,
  JoinGroupByCodeRequest,
  LeaveGroupResultDTO,
  MyRoommateProfile,
  PaginatedGroupInvitationsDTO,
  PaginatedRoommateCandidates,
  PaginatedRoommateConnections,
  RemoveGroupMemberResultDTO,
  RespondGroupInvitationRequest,
  RespondGroupInvitationResponse,
  RoommateCandidateDetail,
  RoommateCandidatesQueryParams,
  RoommateCompatibilityResponse,
  RoommateConnection,
  RoommateConnectionsQueryParams,
  RoommateGroupDTO,
  RoommateGroupInvitationDTO,
  RoommateGroupInvitationsQueryParams,
  TransferGroupLeaderRequest,
  UpdateRoommateVisibilityRequest,
  UpsertRoommateProfileRequest,
} from '../types';
import {
  buildRoommateCandidatesParams,
  buildRoommateConnectionsParams,
  buildRoommateGroupInvitationsParams,
  validateCreateGroupInvitationPayload,
  validateCreateRoommateConnectionPayload,
  validateCreateRoommateGroupPayload,
  validateJoinGroupByCodePayload,
  validateRespondGroupInvitationPayload,
  validateTransferGroupLeaderPayload,
  validateUpsertRoommateProfilePayload,
  validateVisibilityPayload,
} from '../utils/validation';

const ROOMMATE_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  UNAUTHORIZED: 'Vui lòng đăng nhập để sử dụng tính năng ở ghép.',
  FORBIDDEN: 'Chỉ tài khoản Người thuê (TENANT) mới được sử dụng tính năng ở ghép.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  ROOMMATE_PROFILE_NOT_FOUND: 'Bạn chưa tạo hồ sơ ở ghép.',
  ROOMMATE_PROFILE_REQUIRED: 'Vui lòng tạo hồ sơ ở ghép trước khi thực hiện thao tác này.',
  ROOMMATE_PROFILE_INCOMPLETE: 'Hồ sơ chưa đủ thông tin tối thiểu (ngân sách và khu vực).',
  ROOMMATE_PROFILE_PAUSED: 'Vui lòng bật trạng thái đang tìm bạn (SEARCHING) trước khi gửi lời mời.',
  ROOMMATE_CANDIDATE_NOT_FOUND: 'Hồ sơ ứng viên không tồn tại hoặc không khả dụng.',
  ROOMMATE_HARD_FILTER_MISMATCH: 'Hồ sơ của bạn và ứng viên không khớp tiêu chí lọc cứng 2 chiều.',
  ROOMMATE_CONNECTION_NOT_FOUND: 'Kết nối ở ghép không tồn tại.',
  ROOMMATE_CONNECTION_FORBIDDEN: 'Bạn không có quyền thực hiện thao tác trên lời mời này.',
  CONNECTION_ALREADY_EXISTS: 'Đã tồn tại lời mời đang chờ hoặc kết nối đang hoạt động.',
  CONNECTION_INVALID_STATUS: 'Trạng thái kết nối hiện tại không cho phép thao tác này.',
  ROOMMATE_COUNTERPART_INACTIVE: 'Tài khoản đối phương hiện không còn hoạt động.',
  ALREADY_IN_ACTIVE_GROUP: 'Bạn hoặc ứng viên đang tham gia một nhóm ở ghép hoạt động khác.',
  ROOMMATE_GROUP_NOT_FOUND: 'Không tìm thấy nhóm ở ghép.',
  ROOMMATE_GROUP_FORBIDDEN: 'Bạn không có quyền thực hiện thao tác quản trị nhóm này.',
  GROUP_FULL: 'Nhóm ở ghép đã đủ số lượng thành viên.',
  GROUP_LOCKED_BY_RENTAL_REQUEST: 'Nhóm đang bị khóa do có yêu cầu thuê đang xử lý.',
  INVITATION_ALREADY_EXISTS: 'Đã có lời mời vào nhóm đang chờ phản hồi cho ứng viên này.',
  INVITATION_NOT_FOUND: 'Không tìm thấy lời mời tham gia nhóm.',
  INVITATION_INVALID_STATUS: 'Lời mời không còn ở trạng thái cho phép phản hồi.',
  INVALID_INVITATION_TARGET: 'Không thể tự mời chính mình vào nhóm.',
  GROUP_MEMBER_NOT_FOUND: 'Không tìm thấy thành viên trong nhóm.',
  INVALID_TRANSFER_TARGET: 'Không thể tự chuyển quyền trưởng nhóm cho chính mình.',
  LEADER_TRANSFER_REQUIRED: 'Trưởng nhóm cần chuyển quyền cho thành viên khác trước khi rời nhóm.',
  CANNOT_REMOVE_LEADER: 'Không thể tự gỡ trưởng nhóm khỏi nhóm.',
  VALIDATION_ERROR: 'Dữ liệu ở ghép không hợp lệ.',
};

function sanitizeNullableText(value?: string | null): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const roommateMatchingApi = {
  async upsertMyProfile(payload: UpsertRoommateProfileRequest): Promise<MyRoommateProfile> {
    const err = validateUpsertRoommateProfilePayload(payload);
    if (err) throw new Error(err);
    const body: UpsertRoommateProfileRequest = {
      gender: payload.gender,
      preferredGender: payload.preferredGender,
      districtKeyword: payload.districtKeyword.trim(),
      maxBudget: payload.maxBudget,
      sleepSchedule: payload.sleepSchedule,
      smoking: payload.smoking,
      hasPets: payload.hasPets,
      cookingFrequency: payload.cookingFrequency,
      noiseLevel: payload.noiseLevel,
      ...(payload.university !== undefined ? { university: sanitizeNullableText(payload.university) } : {}),
      ...(payload.major !== undefined ? { major: sanitizeNullableText(payload.major) } : {}),
      ...(payload.hometown !== undefined ? { hometown: sanitizeNullableText(payload.hometown) } : {}),
      ...(payload.bio !== undefined ? { bio: sanitizeNullableText(payload.bio) } : {}),
      ...(payload.status !== undefined ? { status: payload.status } : {}),
    };
    try {
      const response = await apiClient.put<MyRoommateProfile>(
        ENDPOINTS.ROOMMATE_MATCHING.MY_PROFILE,
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể lưu hồ sơ ở ghép.');
    }
  },

  async getMyProfile(signal?: AbortSignal): Promise<MyRoommateProfile> {
    try {
      const response = await apiClient.get<MyRoommateProfile>(
        ENDPOINTS.ROOMMATE_MATCHING.MY_PROFILE,
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải hồ sơ ở ghép.');
    }
  },

  async updateMyVisibility(payload: UpdateRoommateVisibilityRequest): Promise<MyRoommateProfile> {
    const err = validateVisibilityPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<MyRoommateProfile>(
        ENDPOINTS.ROOMMATE_MATCHING.MY_VISIBILITY,
        { status: payload.status },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể cập nhật trạng thái hiển thị.');
    }
  },

  async listCandidates(
    params?: RoommateCandidatesQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedRoommateCandidates> {
    const query = buildRoommateCandidatesParams(params);
    try {
      const response = await apiClient.get<PaginatedRoommateCandidates>(
        ENDPOINTS.ROOMMATE_MATCHING.CANDIDATES,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải danh sách ứng viên ở ghép.');
    }
  },

  async getCandidateDetail(
    profileId: string,
    signal?: AbortSignal,
  ): Promise<RoommateCandidateDetail> {
    const id = assertUuid(profileId, 'Mã hồ sơ ứng viên');
    try {
      const response = await apiClient.get<RoommateCandidateDetail>(
        ENDPOINTS.ROOMMATE_MATCHING.CANDIDATE_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải chi tiết ứng viên.');
    }
  },

  async getCompatibility(
    profileId: string,
    signal?: AbortSignal,
  ): Promise<RoommateCompatibilityResponse> {
    const id = assertUuid(profileId, 'Mã hồ sơ ứng viên');
    try {
      const response = await apiClient.get<RoommateCompatibilityResponse>(
        ENDPOINTS.ROOMMATE_MATCHING.COMPATIBILITY(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải điểm tương thích.');
    }
  },

  async createConnection(
    payload: CreateRoommateConnectionRequest,
  ): Promise<RoommateConnection> {
    const err = validateCreateRoommateConnectionPayload(payload);
    if (err) throw new Error(err);
    const body: CreateRoommateConnectionRequest = {
      receiverProfileId: payload.receiverProfileId.trim(),
      ...(payload.message !== undefined ? { message: sanitizeNullableText(payload.message) } : {}),
    };
    try {
      const response = await apiClient.post<RoommateConnection>(
        ENDPOINTS.ROOMMATE_MATCHING.CONNECTIONS,
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể gửi lời mời kết nối.');
    }
  },

  async listConnections(
    params?: RoommateConnectionsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedRoommateConnections> {
    const query = buildRoommateConnectionsParams(params);
    try {
      const response = await apiClient.get<PaginatedRoommateConnections>(
        ENDPOINTS.ROOMMATE_MATCHING.CONNECTIONS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải danh sách kết nối.');
    }
  },

  async acceptConnection(connectionId: string): Promise<RoommateConnection> {
    const id = assertUuid(connectionId, 'Mã kết nối');
    try {
      const response = await apiClient.patch<RoommateConnection>(
        ENDPOINTS.ROOMMATE_MATCHING.ACCEPT_CONNECTION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể chấp nhận lời mời kết nối.');
    }
  },

  async rejectConnection(connectionId: string): Promise<RoommateConnection> {
    const id = assertUuid(connectionId, 'Mã kết nối');
    try {
      const response = await apiClient.patch<RoommateConnection>(
        ENDPOINTS.ROOMMATE_MATCHING.REJECT_CONNECTION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể từ chối lời mời kết nối.');
    }
  },

  async cancelConnection(connectionId: string): Promise<RoommateConnection> {
    const id = assertUuid(connectionId, 'Mã kết nối');
    try {
      const response = await apiClient.patch<RoommateConnection>(
        ENDPOINTS.ROOMMATE_MATCHING.CANCEL_CONNECTION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể hủy hoặc ngắt kết nối.');
    }
  },

  async createGroup(payload: CreateRoommateGroupRequest): Promise<RoommateGroupDTO> {
    const err = validateCreateRoommateGroupPayload(payload);
    if (err) throw new Error(err);
    const body: CreateRoommateGroupRequest = {
      name: payload.name.trim(),
      districtKeyword: payload.districtKeyword.trim(),
      budgetPerPerson: payload.budgetPerPerson,
      maxMembers: payload.maxMembers,
      ...(payload.description !== undefined
        ? { description: sanitizeNullableText(payload.description) }
        : {}),
    };
    try {
      const response = await apiClient.post<RoommateGroupDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.GROUPS,
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tạo nhóm ở ghép.');
    }
  },

  async getMyGroup(signal?: AbortSignal): Promise<RoommateGroupDTO> {
    try {
      const response = await apiClient.get<RoommateGroupDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.MY_GROUP,
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải thông tin nhóm ở ghép.');
    }
  },

  async joinGroupByCode(payload: JoinGroupByCodeRequest): Promise<RoommateGroupDTO> {
    const err = validateJoinGroupByCodePayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<RoommateGroupDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.JOIN_GROUP_BY_CODE,
        { groupCode: normalizeRoommateGroupCode(payload.groupCode) },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể gia nhập nhóm bằng mã mời.');
    }
  },

  async createGroupInvitation(
    groupId: string,
    payload: CreateGroupInvitationRequest,
  ): Promise<RoommateGroupInvitationDTO> {
    const id = assertUuid(groupId, 'Mã nhóm');
    const err = validateCreateGroupInvitationPayload(payload);
    if (err) throw new Error(err);
    const body: CreateGroupInvitationRequest = {
      invitedProfileId: payload.invitedProfileId.trim(),
      ...(payload.message !== undefined ? { message: sanitizeNullableText(payload.message) } : {}),
    };
    try {
      const response = await apiClient.post<RoommateGroupInvitationDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.GROUP_INVITATIONS(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể gửi lời mời vào nhóm.');
    }
  },

  async listGroupInvitations(
    params?: RoommateGroupInvitationsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedGroupInvitationsDTO> {
    const query = buildRoommateGroupInvitationsParams(params);
    try {
      const response = await apiClient.get<PaginatedGroupInvitationsDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.INVITATIONS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể tải danh sách lời mời vào nhóm.');
    }
  },

  async respondGroupInvitation(
    invitationId: string,
    payload: RespondGroupInvitationRequest,
  ): Promise<RespondGroupInvitationResponse> {
    const id = assertUuid(invitationId, 'Mã lời mời');
    const err = validateRespondGroupInvitationPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RespondGroupInvitationResponse>(
        ENDPOINTS.ROOMMATE_MATCHING.RESPOND_INVITATION(id),
        { status: payload.status },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể phản hồi lời mời vào nhóm.');
    }
  },

  async transferGroupLeader(
    groupId: string,
    payload: TransferGroupLeaderRequest,
  ): Promise<RoommateGroupDTO> {
    const id = assertUuid(groupId, 'Mã nhóm');
    const err = validateTransferGroupLeaderPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RoommateGroupDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.TRANSFER_LEADER(id),
        { targetProfileId: payload.targetProfileId.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể chuyển quyền trưởng nhóm.');
    }
  },

  async leaveGroup(groupId: string): Promise<LeaveGroupResultDTO> {
    const id = assertUuid(groupId, 'Mã nhóm');
    try {
      const response = await apiClient.post<LeaveGroupResultDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.LEAVE_GROUP(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể rời nhóm ở ghép.');
    }
  },

  async removeGroupMember(
    groupId: string,
    memberId: string,
  ): Promise<RemoveGroupMemberResultDTO> {
    const gId = assertUuid(groupId, 'Mã nhóm');
    const mId = assertUuid(memberId, 'Mã thành viên');
    try {
      const response = await apiClient.patch<RemoveGroupMemberResultDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.REMOVE_MEMBER(gId, mId),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể gỡ thành viên khỏi nhóm.');
    }
  },

  async dissolveGroup(groupId: string): Promise<RoommateGroupDTO> {
    const id = assertUuid(groupId, 'Mã nhóm');
    try {
      const response = await apiClient.patch<RoommateGroupDTO>(
        ENDPOINTS.ROOMMATE_MATCHING.DISSOLVE_GROUP(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ROOMMATE_ERROR_MESSAGES, 'Không thể giải tán nhóm ở ghép.');
    }
  },
};

export default roommateMatchingApi;
