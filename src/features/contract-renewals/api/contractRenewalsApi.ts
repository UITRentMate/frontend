import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  ContractRenewalsListResponse,
  CreateContractRenewalPayload,
  RenewalRequestDTO,
  RespondContractRenewalPayload,
  RespondContractRenewalResponse,
} from '../types';
import {
  validateCreateRenewalPayload,
  validateRespondRenewalPayload,
} from '../utils/validation';

const RENEWAL_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_CONTRACT_STATUS:
    'Trạng thái hợp đồng hiện tại không cho phép gia hạn.',
  PENDING_RENEWAL_EXISTS:
    'Hợp đồng đang có một đề xuất gia hạn chờ phản hồi.',
  RENEWAL_WINDOW_NOT_OPEN:
    'Chỉ được đề xuất gia hạn trong vòng 30 ngày trước khi hợp đồng hết hạn.',
  OVERDUE_INVOICE_BLOCKS_RENEWAL:
    'Hợp đồng cũ còn hóa đơn chưa thanh toán, vui lòng thanh toán hết trước khi gia hạn.',
  ROOM_UNAVAILABLE_FOR_RENEWAL:
    'Phòng hoặc khu trọ hiện không khả dụng để gia hạn hợp đồng.',
  INVALID_RENEWAL_STATUS:
    'Đề xuất gia hạn không còn ở trạng thái PENDING.',
  CONTRACT_RENEWAL_CONFLICT:
    'Xung đột dữ liệu khi gia hạn hợp đồng. Vui lòng tải lại.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Dữ liệu gia hạn hợp đồng không hợp lệ.',
};

export const contractRenewalsApi = {
  async list(
    contractId: string,
    signal?: AbortSignal,
  ): Promise<ContractRenewalsListResponse> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    try {
      const response = await apiClient.get<ContractRenewalsListResponse>(
        ENDPOINTS.CONTRACT_RENEWALS.LIST(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENEWAL_ERROR_MESSAGES, 'Không thể tải lịch sử gia hạn hợp đồng.');
    }
  },

  async create(
    contractId: string,
    payload: CreateContractRenewalPayload,
  ): Promise<RenewalRequestDTO> {
    const id = assertUuid(contractId, 'Mã hợp đồng');
    const err = validateCreateRenewalPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<RenewalRequestDTO>(
        ENDPOINTS.CONTRACT_RENEWALS.CREATE(id),
        {
          proposedEndDate: payload.proposedEndDate.trim(),
          ...(payload.proposedRent !== undefined
            ? { proposedRent: payload.proposedRent }
            : {}),
          ...(payload.note !== undefined ? { note: payload.note.trim() } : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENEWAL_ERROR_MESSAGES, 'Không thể gửi đề xuất gia hạn hợp đồng.');
    }
  },

  async respond(
    contractId: string,
    renewalId: string,
    payload: RespondContractRenewalPayload,
  ): Promise<RespondContractRenewalResponse> {
    const validContractId = assertUuid(contractId, 'Mã hợp đồng');
    const validRenewalId = assertUuid(renewalId, 'Mã đề xuất gia hạn');
    const err = validateRespondRenewalPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<RespondContractRenewalResponse>(
        ENDPOINTS.CONTRACT_RENEWALS.RESPOND(validContractId, validRenewalId),
        {
          decision: payload.decision,
          ...(payload.responseNote !== undefined
            ? { responseNote: payload.responseNote.trim() }
            : {}),
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENEWAL_ERROR_MESSAGES, 'Không thể phản hồi đề xuất gia hạn.');
    }
  },

  async cancel(
    contractId: string,
    renewalId: string,
  ): Promise<RenewalRequestDTO> {
    const validContractId = assertUuid(contractId, 'Mã hợp đồng');
    const validRenewalId = assertUuid(renewalId, 'Mã đề xuất gia hạn');
    try {
      const response = await apiClient.patch<RenewalRequestDTO>(
        ENDPOINTS.CONTRACT_RENEWALS.CANCEL(validContractId, validRenewalId),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, RENEWAL_ERROR_MESSAGES, 'Không thể hủy đề xuất gia hạn.');
    }
  },
};

export default contractRenewalsApi;
