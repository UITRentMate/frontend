import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CreateComplaintPayload,
  ManagedComplaintDetailDTO,
  ManagedComplaintsListQueryParams,
  PaginatedManagedComplaintsResponse,
  RequestComplaintEvidencePayload,
  ResolveComplaintPayload,
  SubmitComplaintEvidencePayload,
} from '../types';
import {
  buildComplaintsListParams,
  validateCreateComplaintPayload,
  validateRequestEvidencePayload,
  validateResolveComplaintPayload,
  validateSubmitComplaintEvidencePayload,
} from '../utils/validation';

const COMPLAINT_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  COMPLAINT_NOT_FOUND:
    'Khiếu nại không tồn tại hoặc bạn không có quyền truy cập.',
  REPAIR_TICKET_NOT_FOUND:
    'Phiếu sự cố không tồn tại hoặc bạn không có quyền truy cập.',
  CONTRACT_NOT_FOUND:
    'Hợp đồng không tồn tại hoặc bạn không có quyền truy cập.',
  ROOM_NOT_FOUND: 'Phòng trọ không tồn tại.',
  USER_NOT_FOUND: 'Người dùng không tồn tại.',
  DUPLICATE_OPEN_COMPLAINT:
    'Đã tồn tại khiếu nại đang mở cho đối tượng này.',
  COMPLAINT_INVALID_STATUS:
    'Trạng thái hiện tại của khiếu nại không cho phép thực hiện thao tác này.',
  COMPLAINT_ALREADY_CLOSED: 'Khiếu nại đã được đóng trước đó.',
  REPAIR_ESCALATION_TOO_EARLY:
    'Chỉ có thể khiếu nại khi phiếu sự cố đang chờ tiếp nhận quá 72 giờ.',
  REPAIR_TICKET_NOT_ESCALATABLE:
    'Phiếu sự cố không còn ở trạng thái chờ tiếp nhận để khiếu nại.',
  INVALID_CONTRACT_STATUS:
    'Không thể gửi khiếu nại cho hợp đồng đang ở bản nháp.',
  CANNOT_COMPLAINT_SELF:
    'Không thể gửi khiếu nại đối với chính tài khoản hoặc phòng trọ của mình.',
  CANNOT_COMPLAINT_ADMIN:
    'Không thể gửi khiếu nại đối với tài khoản quản trị viên.',
  INVALID_EVIDENCE_RECIPIENT:
    'Người nhận yêu cầu bổ sung bằng chứng phải là người gửi hoặc bên bị khiếu nại.',
  EVIDENCE_LIMIT_EXCEEDED:
    'Chỉ được tải lên tối đa 1 ảnh bằng chứng trong mỗi lần gửi.',
  INVALID_FILE_UPLOAD: 'Tệp ảnh bằng chứng không hợp lệ.',
  FILE_TOO_LARGE: 'Dung lượng file ảnh bằng chứng vượt quá giới hạn 5MB.',
  UNSUPPORTED_MEDIA_TYPE:
    'Định dạng file không hợp lệ (chỉ hỗ trợ JPEG, PNG, WebP).',
  CLOUDINARY_UPLOAD_FAILED:
    'Không thể tải ảnh bằng chứng lên hệ thống lưu trữ, vui lòng thử lại.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Dữ liệu khiếu nại không hợp lệ.',
};

export const complaintsManagementApi = {
  async create(
    payload: CreateComplaintPayload,
  ): Promise<ManagedComplaintDetailDTO> {
    const err = validateCreateComplaintPayload(payload);
    if (err) throw new Error(err);

    try {
      if (payload.evidence) {
        const formData = new FormData();
        if (payload.originTicketId) {
          formData.append('originTicketId', payload.originTicketId.trim());
        }
        if (payload.contractId) {
          formData.append('contractId', payload.contractId.trim());
        }
        if (payload.targetRoomId) {
          formData.append('targetRoomId', payload.targetRoomId.trim());
        }
        if (payload.targetUserId) {
          formData.append('targetUserId', payload.targetUserId.trim());
        }
        formData.append('reason', payload.reason);
        formData.append('subject', payload.subject.trim());
        formData.append('description', payload.description.trim());
        formData.append('evidence', payload.evidence);

        const response = await apiClient.post<ManagedComplaintDetailDTO>(
          ENDPOINTS.COMPLAINTS_MANAGEMENT.CREATE,
          formData,
          {
            headers: { 'Content-Type': undefined },
            timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          },
        );
        return response.data;
      }

      const body = {
        ...(payload.originTicketId
          ? { originTicketId: payload.originTicketId.trim() }
          : {}),
        ...(payload.contractId ? { contractId: payload.contractId.trim() } : {}),
        ...(payload.targetRoomId
          ? { targetRoomId: payload.targetRoomId.trim() }
          : {}),
        ...(payload.targetUserId
          ? { targetUserId: payload.targetUserId.trim() }
          : {}),
        reason: payload.reason,
        subject: payload.subject.trim(),
        description: payload.description.trim(),
      };
      const response = await apiClient.post<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.CREATE,
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, COMPLAINT_ERROR_MESSAGES, 'Không thể gửi khiếu nại.');
    }
  },

  async list(
    params?: ManagedComplaintsListQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedManagedComplaintsResponse> {
    const query = buildComplaintsListParams(params);
    try {
      const response = await apiClient.get<PaginatedManagedComplaintsResponse>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, COMPLAINT_ERROR_MESSAGES, 'Không thể tải danh sách khiếu nại.');
    }
  },

  async getDetail(
    complaintId: string,
    signal?: AbortSignal,
  ): Promise<ManagedComplaintDetailDTO> {
    const id = assertUuid(complaintId, 'Mã khiếu nại');
    try {
      const response = await apiClient.get<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, COMPLAINT_ERROR_MESSAGES, 'Không thể tải chi tiết khiếu nại.');
    }
  },

  async submitEvidence(
    complaintId: string,
    payload: SubmitComplaintEvidencePayload,
  ): Promise<ManagedComplaintDetailDTO> {
    const id = assertUuid(complaintId, 'Mã khiếu nại');
    const err = validateSubmitComplaintEvidencePayload(payload);
    if (err) throw new Error(err);

    try {
      if (payload.evidence) {
        const formData = new FormData();
        formData.append('evidence', payload.evidence);
        if (payload.evidenceNote !== undefined) {
          formData.append('evidenceNote', payload.evidenceNote.trim());
        }
        const response = await apiClient.post<ManagedComplaintDetailDTO>(
          ENDPOINTS.COMPLAINTS_MANAGEMENT.EVIDENCE(id),
          formData,
          {
            headers: { 'Content-Type': undefined },
            timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          },
        );
        return response.data;
      }

      const response = await apiClient.post<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.EVIDENCE(id),
        { evidenceNote: payload.evidenceNote?.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        COMPLAINT_ERROR_MESSAGES,
        'Không thể bổ sung bằng chứng khiếu nại.',
      );
    }
  },

  async investigate(complaintId: string): Promise<ManagedComplaintDetailDTO> {
    const id = assertUuid(complaintId, 'Mã khiếu nại');
    try {
      const response = await apiClient.patch<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_INVESTIGATE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, COMPLAINT_ERROR_MESSAGES, 'Không thể tiếp nhận thụ lý khiếu nại.');
    }
  },

  async requestEvidence(
    complaintId: string,
    payload: RequestComplaintEvidencePayload,
  ): Promise<ManagedComplaintDetailDTO> {
    const id = assertUuid(complaintId, 'Mã khiếu nại');
    const err = validateRequestEvidencePayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_EVIDENCE_REQUESTS(id),
        {
          recipientUserId: payload.recipientUserId.trim(),
          message: payload.message.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        COMPLAINT_ERROR_MESSAGES,
        'Không thể gửi yêu cầu bổ sung bằng chứng.',
      );
    }
  },

  async resolve(
    complaintId: string,
    payload: ResolveComplaintPayload,
  ): Promise<ManagedComplaintDetailDTO> {
    const id = assertUuid(complaintId, 'Mã khiếu nại');
    const err = validateResolveComplaintPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<ManagedComplaintDetailDTO>(
        ENDPOINTS.COMPLAINTS_MANAGEMENT.ADMIN_RESOLUTION(id),
        {
          status: payload.status,
          resolution: payload.resolution.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        COMPLAINT_ERROR_MESSAGES,
        'Không thể cập nhật kết quả xử lý khiếu nại.',
      );
    }
  },
};

export default complaintsManagementApi;
