import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  CancelContractHoldPayload,
  ContractDetailDTO,
  ContractDTO,
  ContractsListQueryParams,
  DepositReceiptDTO,
  DepositReceiptListResponse,
  DepositReminderResponse,
  DepositReviewResponse,
  HandoverRecordDTO,
  PaginatedContractsResponse,
  RecordContractHandoverPayload,
  RejectDepositReceiptPayload,
  RequestContractRevisionPayload,
  SubmitDepositReceiptPayload,
  UpdateContractDraftRequest,
} from '../types';
import {
  buildContractsListParams,
  validateCancelHoldReason,
  validateDepositReceiptInput,
  validateDraftUpdate,
  validateHandoverInput,
  validateRejectReceiptReason,
  validateRevisionNote,
} from '../utils/validation';

const CONTRACT_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_CONTRACT_STATUS:
    'Trạng thái hợp đồng hiện tại không cho phép thực hiện thao tác này.',
  HANDOVER_ALREADY_RECORDED: 'Hợp đồng này đã có biên bản bàn giao phòng.',
  CONTRACT_NOT_ACCEPTED: 'Người thuê chưa chấp nhận điều khoản hợp đồng.',
  DEPOSIT_NOT_CONFIRMED: 'Tiền đặt cọc chưa được xác nhận.',
  HANDOVER_RECORD_REQUIRED:
    'Cần lập biên bản bàn giao (E0/W0) trước khi kích hoạt hợp đồng.',
  ROOM_ALREADY_OCCUPIED: 'Phòng hiện đã có hợp đồng khác đang hoạt động.',
  CANNOT_CANCEL_AFTER_DEPOSIT_CONFIRMED:
    'Không thể hủy giữ chỗ sau khi tiền cọc đã được xác nhận.',
  PENDING_DEPOSIT_RECEIPT_EXISTS:
    'Vui lòng xử lý biên nhận tiền cọc đang chờ duyệt trước khi hủy giữ chỗ.',
  DEPOSIT_DEADLINE_EXPIRED: 'Đã quá thời hạn nộp tiền đặt cọc.',
  DEPOSIT_RECEIPT_ALREADY_PENDING:
    'Hợp đồng đang có một biên nhận tiền cọc chờ xác nhận.',
  INSUFFICIENT_DEPOSIT_AMOUNT: 'Số tiền cọc chưa đạt mức đặt cọc đã chốt.',
  INVALID_DEPOSIT_RECEIPT_STATUS:
    'Biên nhận tiền cọc không còn ở trạng thái chờ xác nhận.',
  FILE_TOO_LARGE: 'Dung lượng ảnh không được vượt quá 5MB.',
  CLOUDINARY_UPLOAD_FAILED: 'Tải ảnh lên thất bại. Vui lòng thử lại.',
  VALIDATION_ERROR: 'Dữ liệu hợp đồng hoặc tiền cọc không hợp lệ.',
};

export const contractsDepositsApi = {
  async list(
    params?: ContractsListQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedContractsResponse> {
    const query = buildContractsListParams(params);
    try {
      const response = await apiClient.get<PaginatedContractsResponse>(
        ENDPOINTS.CONTRACTS_DEPOSITS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể tải danh sách hợp đồng.');
    }
  },

  async getDetail(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<ContractDetailDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<ContractDetailDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể tải chi tiết hợp đồng.');
    }
  },

  async updateDraft(
    contractId: string,
    payload: UpdateContractDraftRequest,
  ): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateDraftUpdate(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.put<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.UPDATE_DRAFT(id),
        {
          startDate: payload.startDate.trim(),
          endDate: payload.endDate.trim(),
          serviceFees: payload.serviceFees.map((fee) => ({
            feeName: fee.feeName.trim(),
            monthlyAmount: fee.monthlyAmount,
          })),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể cập nhật hợp đồng nháp.');
    }
  },

  async sendDraft(contractId: string): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.patch<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.SEND(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể gửi hợp đồng nháp.');
    }
  },

  async acceptTerms(contractId: string): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.patch<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.ACCEPT(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể chấp nhận điều khoản hợp đồng.');
    }
  },

  async requestRevision(
    contractId: string,
    payload: RequestContractRevisionPayload,
  ): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateRevisionNote(payload.note);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.REQUEST_REVISION(id),
        { note: payload.note.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể gửi yêu cầu chỉnh sửa hợp đồng.');
    }
  },

  async recordHandover(
    contractId: string,
    payload: RecordContractHandoverPayload,
  ): Promise<HandoverRecordDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateHandoverInput(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('electricityE0', payload.electricityE0.trim());
    formData.append('waterW0', payload.waterW0.trim());
    formData.append('electricPhoto', payload.electricPhoto);
    formData.append('waterPhoto', payload.waterPhoto);

    try {
      const response = await apiClient.post<HandoverRecordDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.HANDOVER(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể lập biên bản bàn giao phòng.');
    }
  },

  async activate(contractId: string): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.patch<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.ACTIVATE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể kích hoạt hợp đồng.');
    }
  },

  async cancelHold(
    contractId: string,
    payload: CancelContractHoldPayload,
  ): Promise<ContractDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateCancelHoldReason(payload.reason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<ContractDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.CANCEL_HOLD(id),
        { reason: payload.reason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể hủy giữ chỗ hợp đồng.');
    }
  },

  async submitDepositReceipt(
    contractId: string,
    payload: SubmitDepositReceiptPayload,
  ): Promise<DepositReceiptDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateDepositReceiptInput(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('amount', payload.amount.trim());
    formData.append('proof', payload.proof);

    try {
      const response = await apiClient.post<DepositReceiptDTO>(
        ENDPOINTS.CONTRACTS_DEPOSITS.DEPOSIT_RECEIPTS(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể nộp biên nhận tiền cọc.');
    }
  },

  async listDepositReceipts(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<DepositReceiptListResponse> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<DepositReceiptListResponse>(
        ENDPOINTS.CONTRACTS_DEPOSITS.DEPOSIT_RECEIPTS(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể tải lịch sử biên nhận tiền cọc.');
    }
  },

  async confirmDepositReceipt(
    receiptId: string,
  ): Promise<DepositReviewResponse> {
    const id = assertUuid(receiptId, 'Mã biên nhận');
    try {
      const response = await apiClient.patch<DepositReviewResponse>(
        ENDPOINTS.CONTRACTS_DEPOSITS.CONFIRM_RECEIPT(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể xác nhận biên nhận tiền cọc.');
    }
  },

  async rejectDepositReceipt(
    receiptId: string,
    payload: RejectDepositReceiptPayload,
  ): Promise<DepositReviewResponse> {
    const id = assertUuid(receiptId, 'Mã biên nhận');
    const err = validateRejectReceiptReason(payload.rejectionReason);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<DepositReviewResponse>(
        ENDPOINTS.CONTRACTS_DEPOSITS.REJECT_RECEIPT(id),
        { rejectionReason: payload.rejectionReason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONTRACT_ERROR_MESSAGES, 'Không thể từ chối biên nhận tiền cọc.');
    }
  },

  async sendDepositReminder(
    contractId: string,
  ): Promise<DepositReminderResponse> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.post<DepositReminderResponse>(
        ENDPOINTS.CONTRACTS_DEPOSITS.DEPOSIT_REMINDER(id),
      );
      return response.data;
    } catch (error) {
      const retryErr = error as {
        code?: string;
        message?: string;
        retryAfterSeconds?: number;
      };
      if (
        retryErr?.code === 'RATE_LIMITED' &&
        typeof retryErr.retryAfterSeconds === 'number'
      ) {
        const dynamicMessage = `Bạn vừa gửi nhắc cọc gần đây. Vui lòng thử lại sau ${Math.max(1, Math.ceil(retryErr.retryAfterSeconds / 60))} phút.`;
        throw mapContractApiError(
          error,
          { ...CONTRACT_ERROR_MESSAGES, RATE_LIMITED: dynamicMessage },
          dynamicMessage,
        );
      }
      throw mapContractApiError(
        error,
        CONTRACT_ERROR_MESSAGES,
        'Không thể gửi nhắc đóng cọc.',
      );
    }
  },
};

export default contractsDepositsApi;
