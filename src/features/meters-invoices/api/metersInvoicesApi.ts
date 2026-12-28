import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  isValidIsoDateTimeWithOffset,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CancelInvoiceRequest,
  CreateInvoiceRequest,
  InvoiceDetailDTO,
  InvoiceDTO,
  InvoicesListQueryParams,
  IssueInvoiceRequest,
  ListInvoicesResponse,
  ListRoomMeterReadingsResponse,
  RecordMeterReadingPayload,
  RecordMeterReadingResponse,
  RoomMeterReadingsQueryParams,
  UpdateDraftInvoiceRequest,
} from '../types';
import {
  buildInvoicesListParams,
  buildRoomMeterReadingsParams,
  validateCancelInvoicePayload,
  validateCreateInvoicePayload,
  validateRecordMeterReadingPayload,
  validateUpdateDraftInvoicePayload,
} from '../utils/validation';

const INVOICE_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_CONTRACT_STATUS:
    'Trạng thái hợp đồng hiện tại không cho phép thực hiện thao tác hóa đơn.',
  INVOICE_ALREADY_ISSUED:
    'Hóa đơn kỳ này đã được phát hành, không thể ghi đè chỉ số.',
  INVOICE_ALREADY_EXISTS: 'Hóa đơn kỳ này đã tồn tại.',
  INVALID_ADJUSTMENT_TARGET: 'Hóa đơn gốc không hợp lệ để lập điều chỉnh.',
  LIQUIDATION_INVOICE_MANAGED_SEPARATELY:
    'Hóa đơn thanh lý được quản lý tại phân hệ Thanh lý hợp đồng.',
  METER_READING_REGRESSION:
    'Chỉ số đồng hồ mới không được nhỏ hơn chỉ số kỳ trước.',
  INVALID_BILLING_MONTH: 'Kỳ hóa đơn không hợp lệ.',
  WATER_READING_REQUIRED:
    'Cần ghi chỉ số nước hoặc bật chế độ tạm tính nước.',
  ELECTRICITY_READING_REQUIRED:
    'Cần ghi chỉ số điện trước khi phát hành hóa đơn.',
  INVALID_INVOICE_TOTAL: 'Tổng tiền hóa đơn không hợp lệ để phát hành.',
  INVOICE_NOT_EDITABLE: 'Chỉ có thể chỉnh sửa hóa đơn đang ở bản nháp.',
  INVALID_INVOICE_STATUS:
    'Trạng thái hóa đơn hiện tại không cho phép thực hiện thao tác này.',
  INVOICE_HAS_PAYMENTS:
    'Không thể hủy hóa đơn đã phát sinh giao dịch thanh toán.',
  INVOICE_NOT_CANCELLABLE: 'Hóa đơn hiện tại không thể hủy.',
  FILE_TOO_LARGE: 'Dung lượng ảnh đồng hồ không được vượt quá 5MB.',
  CLOUDINARY_UPLOAD_FAILED: 'Tải ảnh đồng hồ lên thất bại. Vui lòng thử lại.',
  VALIDATION_ERROR: 'Dữ liệu chỉ số điện/nước hoặc hóa đơn không hợp lệ.',
};

export const metersInvoicesApi = {
  async recordMeterReading(
    contractId: string,
    payload: RecordMeterReadingPayload,
  ): Promise<RecordMeterReadingResponse> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateRecordMeterReadingPayload(payload);
    if (err) throw new Error(err);

    try {
      if (payload.photo) {
        const formData = new FormData();
        formData.append('billingMonth', payload.billingMonth.trim());
        formData.append('meterType', payload.meterType);
        formData.append('currentValue', payload.currentValue.trim());
        formData.append('photo', payload.photo);

        const response = await apiClient.post<RecordMeterReadingResponse>(
          ENDPOINTS.METERS_INVOICES.RECORD_METER_READING(id),
          formData,
          {
            headers: { 'Content-Type': undefined },
            timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          },
        );
        return response.data;
      }

      const response = await apiClient.post<RecordMeterReadingResponse>(
        ENDPOINTS.METERS_INVOICES.RECORD_METER_READING(id),
        {
          billingMonth: payload.billingMonth.trim(),
          meterType: payload.meterType,
          currentValue: payload.currentValue.trim(),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể ghi nhận chỉ số đồng hồ.',
      );
    }
  },

  async listRoomMeterReadings(
    roomId: string,
    params?: RoomMeterReadingsQueryParams,
    signal?: AbortSignal,
  ): Promise<ListRoomMeterReadingsResponse> {
    const id = assertUuid(roomId, 'Mã phòng');
    const query = buildRoomMeterReadingsParams(params);
    try {
      const response = await apiClient.get<ListRoomMeterReadingsResponse>(
        ENDPOINTS.METERS_INVOICES.LIST_ROOM_METER_READINGS(id),
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể tải lịch sử chỉ số điện/nước.',
      );
    }
  },

  async createInvoice(
    contractId: string,
    payload: CreateInvoiceRequest,
  ): Promise<InvoiceDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateCreateInvoicePayload(payload);
    if (err) throw new Error(err);
    const body: CreateInvoiceRequest =
      payload.invoiceType === 'MONTHLY'
        ? {
            ...payload,
            billingMonth: payload.billingMonth.trim(),
            additionalItems: payload.additionalItems?.map((item) => ({
              ...item,
              description: item.description.trim(),
            })),
          }
        : {
            ...payload,
            adjustsInvoiceId: payload.adjustsInvoiceId.trim(),
            reason: payload.reason.trim(),
            evidenceUrl: payload.evidenceUrl ? payload.evidenceUrl.trim() : payload.evidenceUrl,
            items: payload.items.map((item) => ({
              ...item,
              description: item.description.trim(),
            })),
          };
    try {
      const response = await apiClient.post<InvoiceDTO>(
        ENDPOINTS.METERS_INVOICES.CREATE_INVOICE(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể tạo hóa đơn.',
      );
    }
  },

  async listInvoices(
    params?: InvoicesListQueryParams,
    signal?: AbortSignal,
  ): Promise<ListInvoicesResponse> {
    const query = buildInvoicesListParams(params);
    try {
      const response = await apiClient.get<ListInvoicesResponse>(
        ENDPOINTS.METERS_INVOICES.LIST_INVOICES,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể tải danh sách hóa đơn.',
      );
    }
  },

  async getInvoiceDetail(
    invoiceId: string,
    signal?: AbortSignal,
  ): Promise<InvoiceDetailDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    try {
      const response = await apiClient.get<InvoiceDetailDTO>(
        ENDPOINTS.METERS_INVOICES.INVOICE_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể tải chi tiết hóa đơn.',
      );
    }
  },

  async updateDraftInvoice(
    invoiceId: string,
    payload: UpdateDraftInvoiceRequest,
  ): Promise<InvoiceDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    const err = validateUpdateDraftInvoicePayload(payload);
    if (err) throw new Error(err);
    const body: UpdateDraftInvoiceRequest = {
      ...payload,
      items: payload.items?.map((item) => ({
        ...item,
        description: item.description.trim(),
        reason: item.reason ? item.reason.trim() : item.reason,
        evidenceUrl: item.evidenceUrl ? item.evidenceUrl.trim() : item.evidenceUrl,
      })),
    };
    try {
      const response = await apiClient.put<InvoiceDTO>(
        ENDPOINTS.METERS_INVOICES.UPDATE_DRAFT_INVOICE(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể cập nhật hóa đơn nháp.',
      );
    }
  },

  async issueInvoice(
    invoiceId: string,
    payload?: IssueInvoiceRequest,
  ): Promise<InvoiceDetailDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    if (payload?.dueAt && !isValidIsoDateTimeWithOffset(payload.dueAt)) {
      throw new Error('Hạn thanh toán phải đúng định dạng ngày giờ hợp lệ.');
    }
    try {
      const response = await apiClient.patch<InvoiceDetailDTO>(
        ENDPOINTS.METERS_INVOICES.ISSUE_INVOICE(id),
        payload ?? {},
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể phát hành hóa đơn.',
      );
    }
  },

  async cancelInvoice(
    invoiceId: string,
    payload: CancelInvoiceRequest,
  ): Promise<InvoiceDetailDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    const err = validateCancelInvoicePayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<InvoiceDetailDTO>(
        ENDPOINTS.METERS_INVOICES.CANCEL_INVOICE(id),
        { cancelledReason: payload.cancelledReason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        INVOICE_ERROR_MESSAGES,
        'Không thể hủy hóa đơn.',
      );
    }
  },
};

export default metersInvoicesApi;
