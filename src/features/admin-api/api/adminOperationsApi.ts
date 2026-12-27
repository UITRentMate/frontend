import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  AdminAuditLogDTO,
  AdminAuditLogsListParams,
  AdminRoomDetailDTO,
  AdminRoomModerationResponse,
  AdminRoomsListParams,
  AdminUserDetailResponse,
  AdminUsersListParams,
  ListAdminAuditLogsResponse,
  ListAdminRoomsResponse,
  ListAdminUsersResponse,
  LockAdminUserResponse,
  ReasonOptionalPayload,
  ReasonRequiredPayload,
  UnlockAdminUserResponse,
  WarnAdminUserPayload,
  WarnAdminUserResponse,
} from '../types';
import {
  buildAdminAuditLogsParams,
  buildAdminRoomsParams,
  buildAdminUsersParams,
  validateAdminOptionalReason,
  validateAdminRequiredReason,
  validateWarnAdminUserPayload,
} from '../utils/validation';

const ADMIN_OPS_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  FORBIDDEN: 'Chỉ quản trị viên (ADMIN) mới được phép thực hiện thao tác này.',
  ACCOUNT_LOCKED: 'Tài khoản quản trị đã bị khóa hoặc chưa kích hoạt.',
  CANNOT_LOCK_ADMIN: 'Không thể khóa tài khoản quản trị viên khác.',
  CANNOT_LOCK_SELF: 'Không thể tự khóa tài khoản của chính mình.',
  USER_ALREADY_LOCKED: 'Tài khoản người dùng này đang ở trạng thái khóa.',
  USER_NOT_LOCKED: 'Tài khoản người dùng này hiện không bị khóa.',
  ROOM_ALREADY_LOCKED: 'Phòng trọ này đang bị Admin khóa kiểm duyệt.',
  ROOM_NOT_LOCKED: 'Phòng trọ này hiện không bị khóa.',
  NOT_FOUND: 'Không tìm thấy tài nguyên yêu cầu.',
  VALIDATION_ERROR: 'Dữ liệu quản trị không hợp lệ.',
};

export const adminOperationsApi = {
  async listUsers(
    params?: AdminUsersListParams,
    signal?: AbortSignal,
  ): Promise<ListAdminUsersResponse> {
    const query = buildAdminUsersParams(params);
    try {
      const response = await apiClient.get<ListAdminUsersResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.USERS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải danh sách người dùng.');
    }
  },

  async getUserDetail(
    userId: string,
    signal?: AbortSignal,
  ): Promise<AdminUserDetailResponse> {
    const id = assertUuid(userId, 'Mã người dùng');
    try {
      const response = await apiClient.get<AdminUserDetailResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.USER_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải chi tiết người dùng.');
    }
  },

  async lockUser(
    userId: string,
    payload: ReasonRequiredPayload,
  ): Promise<LockAdminUserResponse> {
    const id = assertUuid(userId, 'Mã người dùng');
    const err = validateAdminRequiredReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<LockAdminUserResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.LOCK_USER(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể khóa tài khoản người dùng.');
    }
  },

  async unlockUser(
    userId: string,
    payload?: ReasonOptionalPayload,
  ): Promise<UnlockAdminUserResponse> {
    const id = assertUuid(userId, 'Mã người dùng');
    const err = validateAdminOptionalReason(payload?.reason);
    if (err) throw new Error(err);
    const body: ReasonOptionalPayload = payload?.reason?.trim()
      ? { reason: payload.reason.trim() }
      : {};
    try {
      const response = await apiClient.patch<UnlockAdminUserResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.UNLOCK_USER(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể mở khóa tài khoản người dùng.');
    }
  },

  async warnUser(
    userId: string,
    payload: WarnAdminUserPayload,
  ): Promise<WarnAdminUserResponse> {
    const id = assertUuid(userId, 'Mã người dùng');
    const err = validateWarnAdminUserPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<WarnAdminUserResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.WARN_USER(id),
        {
          message: payload.message.trim(),
          ...(payload.relatedComplaintId
            ? { relatedComplaintId: payload.relatedComplaintId.trim() }
            : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể gửi cảnh báo tới người dùng.');
    }
  },

  async listRooms(
    params?: AdminRoomsListParams,
    signal?: AbortSignal,
  ): Promise<ListAdminRoomsResponse> {
    const query = buildAdminRoomsParams(params);
    try {
      const response = await apiClient.get<ListAdminRoomsResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.ROOMS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải danh sách phòng kiểm duyệt.');
    }
  },

  async getRoomDetail(
    roomId: string,
    signal?: AbortSignal,
  ): Promise<AdminRoomDetailDTO> {
    const id = assertUuid(roomId, 'Mã phòng');
    try {
      const response = await apiClient.get<AdminRoomDetailDTO>(
        ENDPOINTS.ADMIN_OPERATIONS.ROOM_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải chi tiết phòng kiểm duyệt.');
    }
  },

  async lockRoom(
    roomId: string,
    payload: ReasonRequiredPayload,
  ): Promise<AdminRoomModerationResponse> {
    const id = assertUuid(roomId, 'Mã phòng');
    const err = validateAdminRequiredReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<AdminRoomModerationResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.LOCK_ROOM(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể khóa phòng vi phạm.');
    }
  },

  async unlockRoom(
    roomId: string,
    payload?: ReasonOptionalPayload,
  ): Promise<AdminRoomModerationResponse> {
    const id = assertUuid(roomId, 'Mã phòng');
    const err = validateAdminOptionalReason(payload?.reason);
    if (err) throw new Error(err);
    const body: ReasonOptionalPayload = payload?.reason?.trim()
      ? { reason: payload.reason.trim() }
      : {};
    try {
      const response = await apiClient.patch<AdminRoomModerationResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.UNLOCK_ROOM(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể mở khóa phòng.');
    }
  },

  async listAuditLogs(
    params?: AdminAuditLogsListParams,
    signal?: AbortSignal,
  ): Promise<ListAdminAuditLogsResponse> {
    const query = buildAdminAuditLogsParams(params);
    try {
      const response = await apiClient.get<ListAdminAuditLogsResponse>(
        ENDPOINTS.ADMIN_OPERATIONS.AUDIT_LOGS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải nhật ký kiểm toán.');
    }
  },

  async getAuditLogDetail(
    logId: string,
    signal?: AbortSignal,
  ): Promise<AdminAuditLogDTO> {
    const id = assertUuid(logId, 'Mã nhật ký');
    try {
      const response = await apiClient.get<AdminAuditLogDTO>(
        ENDPOINTS.ADMIN_OPERATIONS.AUDIT_LOG_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, ADMIN_OPS_ERROR_MESSAGES, 'Không thể tải chi tiết nhật ký.');
    }
  },
};

export default adminOperationsApi;
