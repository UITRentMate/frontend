import { ENDPOINTS } from '@/api/endpoints';
import apiClient, { MULTIPART_UPLOAD_TIMEOUT_MS } from '@/lib/apiClient';
import type { ApiError } from '@/types';

import type {
  AdminLandlordVerificationDTO,
  AdminLandlordVerificationListDTO,
  AdminLandlordVerificationListParams,
  LandlordVerificationDTO,
  LandlordVerificationHistoryDTO,
  RejectLandlordApplicationPayload,
  SubmitLandlordVerificationPayload,
} from '../types';
import { validateRejectReason, validateVerificationFile } from '../utils/validation';

function mapVerificationError(error: unknown, fallback: string): Error {
  const apiErr = error as Partial<ApiError>;
  const code = apiErr?.code;

  if (code === 'ALREADY_LANDLORD') {
    return new Error('Tài khoản của bạn đã là Chủ trọ.');
  }
  if (code === 'VERIFICATION_ALREADY_PENDING') {
    return new Error('Bạn đang có một hồ sơ xác minh Chủ trọ chờ duyệt.');
  }
  if (code === 'INVALID_APPLICATION_STATUS') {
    return new Error('Hồ sơ xác minh đã được xử lý trước đó.');
  }
  if (code === 'APPLICANT_NOT_ELIGIBLE') {
    return new Error('Tài khoản người nộp không đủ điều kiện xác minh (cần tài khoản người thuê đang hoạt động).');
  }
  if (code === 'FILE_TOO_LARGE' || apiErr?.statusCode === 413) {
    return new Error('Dung lượng mỗi file ảnh không được vượt quá 5MB.');
  }
  if (code === 'INVALID_IMAGE_FORMAT' || apiErr?.statusCode === 415) {
    return new Error('Chỉ hỗ trợ ảnh định dạng JPEG, PNG hoặc WebP.');
  }
  if (apiErr?.message) {
    return new Error(apiErr.message);
  }
  return new Error(fallback);
}

export const landlordVerificationsApi = {
  /**
   * LAND-01: POST /api/v1/landlord-verifications (multipart/form-data)
   */
  async submit(
    payload: SubmitLandlordVerificationPayload,
  ): Promise<LandlordVerificationDTO> {
    const frontErr = validateVerificationFile(payload.cccdFront, 'CCCD mặt trước');
    if (frontErr) throw new Error(frontErr);
    const backErr = validateVerificationFile(payload.cccdBack, 'CCCD mặt sau');
    if (backErr) throw new Error(backErr);
    const proofErr = validateVerificationFile(
      payload.ownershipProof,
      'Giấy tờ quyền sở hữu/cho thuê',
    );
    if (proofErr) throw new Error(proofErr);

    const formData = new FormData();
    formData.append('cccdFront', payload.cccdFront);
    formData.append('cccdBack', payload.cccdBack);
    formData.append('ownershipProof', payload.ownershipProof);

    try {
      const response = await apiClient.post<LandlordVerificationDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.SUBMIT,
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể nộp hồ sơ xác minh Chủ trọ.');
    }
  },

  /**
   * LAND-02: GET /api/v1/landlord-verifications/me
   */
  async getMyHistory(signal?: AbortSignal): Promise<LandlordVerificationHistoryDTO> {
    try {
      const response = await apiClient.get<LandlordVerificationHistoryDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.ME,
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể tải lịch sử xác minh Chủ trọ.');
    }
  },

  /**
   * LAND-04: GET /api/v1/admin/landlord-verifications
   */
  async listAdmin(
    params?: AdminLandlordVerificationListParams,
    signal?: AbortSignal,
  ): Promise<AdminLandlordVerificationListDTO> {
    try {
      const response = await apiClient.get<AdminLandlordVerificationListDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_LIST,
        { params, signal },
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể tải danh sách hồ sơ xác minh.');
    }
  },

  /**
   * LAND-05: GET /api/v1/admin/landlord-verifications/:applicationId
   */
  async getAdminDetail(
    applicationId: string,
    signal?: AbortSignal,
  ): Promise<AdminLandlordVerificationDTO> {
    try {
      const response = await apiClient.get<AdminLandlordVerificationDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_DETAIL(applicationId),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể tải chi tiết hồ sơ xác minh.');
    }
  },

  /**
   * LAND-06: PATCH /api/v1/admin/landlord-verifications/:applicationId/approve
   */
  async approve(applicationId: string): Promise<AdminLandlordVerificationDTO> {
    try {
      const response = await apiClient.patch<AdminLandlordVerificationDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_APPROVE(applicationId),
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể phê duyệt hồ sơ xác minh.');
    }
  },

  /**
   * LAND-07: PATCH /api/v1/admin/landlord-verifications/:applicationId/reject
   */
  async reject(
    applicationId: string,
    payload: RejectLandlordApplicationPayload,
  ): Promise<AdminLandlordVerificationDTO> {
    const validationError = validateRejectReason(payload.rejectionReason);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      const response = await apiClient.patch<AdminLandlordVerificationDTO>(
        ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_REJECT(applicationId),
        { rejectionReason: payload.rejectionReason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapVerificationError(error, 'Không thể từ chối hồ sơ xác minh.');
    }
  },
};

export default landlordVerificationsApi;
