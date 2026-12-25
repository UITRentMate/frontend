import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  ApproveRentalRequestResponse,
  CreateRentalRequestPayload,
  PaginatedRentalRequestsResponse,
  RejectRentalRequestPayload,
  RejectRentalRequestResponse,
  RentalRequestCreatedResponse,
  RentalRequestDetailResponse,
  RentalRequestsQueryParams,
} from '../types';
import {
  buildRentalRequestsParams,
  validateCreateRentalRequest,
  validateRentalRejectReason,
} from '../utils/validation';

const RENTAL_REQUEST_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  ROOM_NOT_FOUND: 'Phòng trọ không tồn tại hoặc hiện không khả dụng công khai.',
  DUPLICATE_RENTAL_REQUEST:
    'Bạn đã có một yêu cầu thuê đang chờ duyệt cho phòng này.',
  RENTAL_REQUEST_NOT_FOUND:
    'Yêu cầu thuê không tồn tại hoặc bạn không có quyền truy cập.',
  INVALID_STATUS_TRANSITION:
    'Trạng thái yêu cầu thuê hiện tại không cho phép từ chối.',
  INVALID_RENTAL_REQUEST_STATUS:
    'Yêu cầu thuê không còn ở trạng thái PENDING.',
  ROOM_ALREADY_HELD: 'Phòng hiện không đủ điều kiện để giữ chỗ.',
  EXCEEDS_ROOM_MAX_OCCUPANTS:
    'Số lượng thành viên nhóm vượt quá sức chứa tối đa của phòng.',
  GROUP_LOCKED_BY_RENTAL_REQUEST:
    'Nhóm ở ghép đang có yêu cầu thuê đang xử lý nên chưa thể gửi thêm yêu cầu mới.',
  VALIDATION_ERROR: 'Dữ liệu yêu cầu thuê không hợp lệ.',
};

export const rentalRequestsApi = {
  async create(
    payload: CreateRentalRequestPayload,
  ): Promise<RentalRequestCreatedResponse> {
    const err = validateCreateRentalRequest(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<RentalRequestCreatedResponse>(
        ENDPOINTS.RENTAL_REQUESTS.CREATE,
        {
          roomId: payload.roomId.trim(),
          desiredMoveInDate: payload.desiredMoveInDate.trim(),
          ...(payload.durationMonths !== undefined
            ? { durationMonths: payload.durationMonths }
            : {}),
          ...(payload.message !== undefined
            ? { message: payload.message?.trim() ?? null }
            : {}),
          ...(payload.roommateGroupId !== undefined
            ? { roommateGroupId: payload.roommateGroupId?.trim() ?? null }
            : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENTAL_REQUEST_ERROR_MESSAGES, 'Không thể gửi yêu cầu thuê phòng.');
    }
  },

  async list(
    params?: RentalRequestsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedRentalRequestsResponse> {
    const query = buildRentalRequestsParams(params);
    try {
      const response = await apiClient.get<PaginatedRentalRequestsResponse>(
        ENDPOINTS.RENTAL_REQUESTS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENTAL_REQUEST_ERROR_MESSAGES, 'Không thể tải danh sách yêu cầu thuê.');
    }
  },

  async getDetail(
    requestId: string,
    signal?: AbortSignal,
  ): Promise<RentalRequestDetailResponse> {
    const id = assertUuid(requestId, 'Mã yêu cầu thuê');
    try {
      const response = await apiClient.get<RentalRequestDetailResponse>(
        ENDPOINTS.RENTAL_REQUESTS.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENTAL_REQUEST_ERROR_MESSAGES, 'Không thể tải chi tiết yêu cầu thuê.');
    }
  },

  async approve(requestId: string): Promise<ApproveRentalRequestResponse> {
    const id = assertUuid(requestId, 'Mã yêu cầu thuê');
    try {
      const response = await apiClient.patch<ApproveRentalRequestResponse>(
        ENDPOINTS.RENTAL_REQUESTS.APPROVE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENTAL_REQUEST_ERROR_MESSAGES, 'Không thể duyệt yêu cầu thuê.');
    }
  },

  async reject(
    requestId: string,
    payload: RejectRentalRequestPayload,
  ): Promise<RejectRentalRequestResponse> {
    const id = assertUuid(requestId, 'Mã yêu cầu thuê');
    const err = validateRentalRejectReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RejectRentalRequestResponse>(
        ENDPOINTS.RENTAL_REQUESTS.REJECT(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENTAL_REQUEST_ERROR_MESSAGES, 'Không thể từ chối yêu cầu thuê.');
    }
  },
};

export default rentalRequestsApi;
