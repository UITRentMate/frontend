import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  AcceptRepairTicketPayload,
  CompleteRepairTicketPayload,
  CreateRepairTicketPayload,
  PaginatedRepairTicketsResponse,
  RejectRepairCompletionPayload,
  RepairTicketDetailDTO,
  RepairTicketsListQueryParams,
} from '../types';
import {
  buildRepairTicketsListParams,
  validateAcceptRepairTicketPayload,
  validateCompleteRepairTicketPayload,
  validateCreateRepairTicketPayload,
  validateRejectRepairCompletionPayload,
} from '../utils/validation';

const REPAIR_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  ROOM_NOT_FOUND:
    'Phòng trọ không tồn tại hoặc bạn không có hợp đồng đang hiệu lực tại phòng này.',
  PROPERTY_NOT_FOUND:
    'Khu trọ không tồn tại hoặc bạn không có hợp đồng đang hiệu lực tại khu trọ này.',
  REPAIR_TICKET_NOT_FOUND:
    'Phiếu sự cố không tồn tại hoặc bạn không có quyền truy cập.',
  REPAIR_TICKET_INVALID_STATUS:
    'Trạng thái hiện tại của phiếu sự cố không cho phép thực hiện thao tác này.',
  REPAIR_TICKET_ALREADY_CLOSED: 'Phiếu sự cố đã được đóng trước đó.',
  REPAIR_TICKET_AUTO_CLOSED:
    'Phiếu sự cố đã tự động đóng sau 5 ngày kể từ khi hoàn tất sửa chữa.',
  ATTACHMENTS_REQUIRED: 'Vui lòng đính kèm ít nhất 1 ảnh hợp lệ.',
  ATTACHMENT_LIMIT_EXCEEDED: 'Số lượng ảnh tải lên vượt quá giới hạn cho phép.',
  FILE_TOO_LARGE: 'Dung lượng file ảnh vượt quá giới hạn tối đa 5MB.',
  UNSUPPORTED_MEDIA_TYPE:
    'Nội dung file không đúng định dạng ảnh hợp lệ (JPEG, PNG, WebP).',
  CLOUDINARY_UPLOAD_FAILED:
    'Không thể tải ảnh đính kèm lên hệ thống lưu trữ, vui lòng thử lại.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Dữ liệu phiếu sự cố không hợp lệ.',
};

export const repairTicketsApi = {
  async create(
    payload: CreateRepairTicketPayload,
  ): Promise<RepairTicketDetailDTO> {
    const err = validateCreateRepairTicketPayload(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    if (payload.roomId) formData.append('roomId', payload.roomId.trim());
    if (payload.propertyId) formData.append('propertyId', payload.propertyId.trim());
    formData.append('title', payload.title.trim());
    formData.append('description', payload.description.trim());
    if (payload.priority) formData.append('priority', payload.priority);
    for (const file of payload.attachments) {
      formData.append('attachments', file);
    }

    try {
      const response = await apiClient.post<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.CREATE,
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể tạo phiếu báo cáo sự cố.');
    }
  },

  async list(
    params?: RepairTicketsListQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedRepairTicketsResponse> {
    const query = buildRepairTicketsListParams(params);
    try {
      const response = await apiClient.get<PaginatedRepairTicketsResponse>(
        ENDPOINTS.REPAIR_TICKETS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể tải danh sách phiếu sự cố.');
    }
  },

  async getDetail(
    ticketId: string,
    signal?: AbortSignal,
  ): Promise<RepairTicketDetailDTO> {
    const id = assertUuid(ticketId, 'Mã phiếu sự cố');
    try {
      const response = await apiClient.get<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể tải chi tiết phiếu sự cố.');
    }
  },

  async accept(
    ticketId: string,
    payload: AcceptRepairTicketPayload,
  ): Promise<RepairTicketDetailDTO> {
    const id = assertUuid(ticketId, 'Mã phiếu sự cố');
    const err = validateAcceptRepairTicketPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.ACCEPT(id),
        {
          resolutionPlan: payload.resolutionPlan.trim(),
          scheduledAt: payload.scheduledAt.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể tiếp nhận phiếu sự cố.');
    }
  },

  async complete(
    ticketId: string,
    payload: CompleteRepairTicketPayload,
  ): Promise<RepairTicketDetailDTO> {
    const id = assertUuid(ticketId, 'Mã phiếu sự cố');
    const err = validateCompleteRepairTicketPayload(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    for (const file of payload.attachments) {
      formData.append('attachments', file);
    }
    if (payload.repairCost !== undefined) {
      formData.append('repairCost', String(payload.repairCost));
    }
    if (payload.costBearer !== undefined) {
      formData.append('costBearer', payload.costBearer);
    }

    try {
      const response = await apiClient.patch<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.COMPLETE(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể báo hoàn tất sửa chữa.');
    }
  },

  async confirmCompletion(ticketId: string): Promise<RepairTicketDetailDTO> {
    const id = assertUuid(ticketId, 'Mã phiếu sự cố');
    try {
      const response = await apiClient.patch<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.CONFIRM_COMPLETION(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể nghiệm thu phiếu sự cố.');
    }
  },

  async rejectCompletion(
    ticketId: string,
    payload: RejectRepairCompletionPayload,
  ): Promise<RepairTicketDetailDTO> {
    const id = assertUuid(ticketId, 'Mã phiếu sự cố');
    const err = validateRejectRepairCompletionPayload(payload);
    if (err) throw new Error(err);

    const trimmedReason = payload.reason.trim();
    const hasFiles = Boolean(payload.attachments && payload.attachments.length > 0);

    try {
      if (hasFiles && payload.attachments) {
        const formData = new FormData();
        formData.append('reason', trimmedReason);
        for (const file of payload.attachments) {
          formData.append('attachments', file);
        }
        const response = await apiClient.patch<RepairTicketDetailDTO>(
          ENDPOINTS.REPAIR_TICKETS.REJECT_COMPLETION(id),
          formData,
          {
            headers: { 'Content-Type': undefined },
            timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          },
        );
        return response.data;
      }

      const response = await apiClient.patch<RepairTicketDetailDTO>(
        ENDPOINTS.REPAIR_TICKETS.REJECT_COMPLETION(id),
        { reason: trimmedReason },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, REPAIR_ERROR_MESSAGES, 'Không thể mở lại phiếu sự cố.');
    }
  },
};

export default repairTicketsApi;
