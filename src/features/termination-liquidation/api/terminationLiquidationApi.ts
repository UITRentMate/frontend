import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
  validateImageUploadFile,
} from '@/utils/contractValidators';

import type {
  AdminBadDebtsQueryParams,
  AdminBadDebtsResponse,
  CreateTerminationNoticePayload,
  DisputeLiquidationPayload,
  LiquidationDTO,
  LiquidationInputPayload,
  TerminationNoticeDTO,
  TerminationNoticesListResponse,
  UnilateralLiquidationPayload,
  UploadRefundProofPayload,
} from '../types';
import {
  buildAdminBadDebtsParams,
  validateDisputePayload,
  validateLiquidationInput,
  validateTerminationNoticePayload,
  validateUnilateralLiquidationPayload,
} from '../utils/validation';

const TERMINATION_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  CONTRACT_NOT_FOUND:
    'Hợp đồng không tồn tại hoặc bạn không có quyền truy cập.',
  LIQUIDATION_NOT_FOUND:
    'Bảng thanh lý không tồn tại hoặc bạn không có quyền truy cập.',
  INVALID_CONTRACT_STATUS:
    'Trạng thái hợp đồng hiện tại không cho phép thực hiện thao tác này.',
  ACTIVE_TERMINATION_NOTICE_EXISTS:
    'Hợp đồng đã có thông báo trả phòng đang hoạt động.',
  LIQUIDATION_ALREADY_EXISTS: 'Hợp đồng đã có bảng thanh lý.',
  INVALID_LIQUIDATION_STATUS:
    'Trạng thái bảng thanh lý hiện tại không cho phép thực hiện thao tác này.',
  OPEN_COMPLAINT_BLOCKS_LIQUIDATION:
    'Không thể tiếp tục thanh lý khi còn khiếu nại đang mở.',
  INVALID_METER_READING:
    'Chỉ số điện/nước cuối kỳ không hợp lệ (phải >= chỉ số kỳ trước).',
  UNILATERAL_LIQUIDATION_NOT_ELIGIBLE:
    'Chưa đủ điều kiện đơn phương thanh lý (cần sau 5 ngày phản hồi).',
  FILE_TOO_LARGE: 'Dung lượng ảnh không được vượt quá 5MB.',
  CLOUDINARY_UPLOAD_FAILED: 'Tải ảnh lên thất bại. Vui lòng thử lại.',
  VALIDATION_ERROR: 'Dữ liệu trả phòng hoặc thanh lý không hợp lệ.',
};

export const terminationLiquidationApi = {
  async createNotice(
    contractId: string,
    payload: CreateTerminationNoticePayload,
  ): Promise<TerminationNoticeDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateTerminationNoticePayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<TerminationNoticeDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.NOTICES(id),
        {
          plannedMoveout: payload.plannedMoveout.trim(),
          ...(payload.reason !== undefined ? { reason: payload.reason.trim() } : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể gửi thông báo trả phòng.');
    }
  },

  async listNotices(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<TerminationNoticesListResponse> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<TerminationNoticesListResponse>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.NOTICES(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể tải thông báo trả phòng.');
    }
  },

  async createLiquidation(
    contractId: string,
    payload: LiquidationInputPayload,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateLiquidationInput(payload);
    if (err) throw new Error(err);
    const body: LiquidationInputPayload = {
      ...payload,
      actualMoveout: payload.actualMoveout.trim(),
      finalElectricPhotoUrl: payload.finalElectricPhotoUrl.trim(),
      finalWaterPhotoUrl: payload.finalWaterPhotoUrl.trim(),
      deductions: payload.deductions?.map((item) => ({
        ...item,
        description: item.description.trim(),
        evidenceUrl: item.evidenceUrl.trim(),
      })),
    };
    try {
      const response = await apiClient.post<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CREATE_LIQUIDATION(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể lập bảng thanh lý hợp đồng.');
    }
  },

  async getLiquidation(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.GET_LIQUIDATION(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể tải bảng thanh lý hợp đồng.');
    }
  },

  async updateDisputedLiquidation(
    liquidationId: string,
    payload: LiquidationInputPayload,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(liquidationId, 'Mã bảng thanh lý');
    const err = validateLiquidationInput(payload);
    if (err) throw new Error(err);
    const body: LiquidationInputPayload = {
      ...payload,
      actualMoveout: payload.actualMoveout.trim(),
      finalElectricPhotoUrl: payload.finalElectricPhotoUrl.trim(),
      finalWaterPhotoUrl: payload.finalWaterPhotoUrl.trim(),
      deductions: payload.deductions?.map((item) => ({
        ...item,
        description: item.description.trim(),
        evidenceUrl: item.evidenceUrl.trim(),
      })),
    };
    try {
      const response = await apiClient.put<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UPDATE_LIQUIDATION(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể cập nhật bảng thanh lý.');
    }
  },

  async confirmLiquidation(liquidationId: string): Promise<LiquidationDTO> {
    const id = assertUuid(liquidationId, 'Mã bảng thanh lý');
    try {
      const response = await apiClient.patch<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CONFIRM_LIQUIDATION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể xác nhận bảng thanh lý.');
    }
  },

  async disputeLiquidation(
    liquidationId: string,
    payload: DisputeLiquidationPayload,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(liquidationId, 'Mã bảng thanh lý');
    const err = validateDisputePayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.DISPUTE_LIQUIDATION(id),
        {
          disputeReason: payload.disputeReason.trim(),
          ...(payload.disputeEvidenceUrl
            ? { disputeEvidenceUrl: payload.disputeEvidenceUrl.trim() }
            : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể gửi tranh chấp bảng thanh lý.');
    }
  },

  async uploadRefundProof(
    liquidationId: string,
    payload: UploadRefundProofPayload,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(liquidationId, 'Mã bảng thanh lý');
    const err = validateImageUploadFile(payload.refundProof, 'Ảnh hoàn tiền cọc');
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('refundProof', payload.refundProof);

    try {
      const response = await apiClient.post<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.REFUND_PROOF(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể tải ảnh hoàn tiền cọc.');
    }
  },

  async confirmRefund(liquidationId: string): Promise<LiquidationDTO> {
    const id = assertUuid(liquidationId, 'Mã bảng thanh lý');
    try {
      const response = await apiClient.patch<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.CONFIRM_REFUND(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể xác nhận đã nhận tiền hoàn cọc.');
    }
  },

  async uploadEvidence(
    contractId: string,
    file: File,
  ): Promise<{ url: string; publicId: string }> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateImageUploadFile(file, 'Ảnh bằng chứng thanh lý');
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiClient.post<{ url: string; publicId: string }>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UPLOAD_EVIDENCE(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        TERMINATION_ERROR_MESSAGES,
        'Không thể tải ảnh bằng chứng thanh lý.',
      );
    }
  },

  async unilateralLiquidate(
    contractId: string,
    payload: UnilateralLiquidationPayload,
  ): Promise<LiquidationDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateUnilateralLiquidationPayload(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('unilateralReason', payload.unilateralReason.trim());
    if (payload.targetRoomStatus) {
      formData.append('targetRoomStatus', payload.targetRoomStatus);
    }
    formData.append('inspectionPhoto', payload.inspectionPhoto);

    try {
      const response = await apiClient.post<LiquidationDTO>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.UNILATERAL_LIQUIDATION(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể đơn phương thanh lý hợp đồng.');
    }
  },

  async listAdminBadDebts(
    params?: AdminBadDebtsQueryParams,
    signal?: AbortSignal,
  ): Promise<AdminBadDebtsResponse> {
    const query = buildAdminBadDebtsParams(params);
    try {
      const response = await apiClient.get<AdminBadDebtsResponse>(
        ENDPOINTS.CONTRACT_TERMINATION_LIQUIDATION.ADMIN_BAD_DEBTS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, TERMINATION_ERROR_MESSAGES, 'Không thể tải danh sách nợ xấu.');
    }
  },
};

export default terminationLiquidationApi;
