import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { DEFAULT_DEPOSIT_DEADLINE_HOURS } from '../constants';
import {
  MOCK_CONTRACT_CONFIRMATION_BY_ID,
  MOCK_CONTRACT_CONFIRMATION_DETAIL,
} from '../services/mockData';
import type {
  AcceptContractTermsPayload,
  AcceptContractTermsResponse,
  ContractConfirmationDetail,
  RequestContractRevisionPayload,
  RequestContractRevisionResponse,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CONTRACT_CONFIRMATION_MOCK === 'true';

export const contractConfirmationApi = {
  getContractForConfirmation: async (contractId: string): Promise<ContractConfirmationDetail> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const cleanId = contractId.trim();
      const normalizedKey = cleanId.toLowerCase();
      const matched =
        MOCK_CONTRACT_CONFIRMATION_BY_ID[normalizedKey] ?? MOCK_CONTRACT_CONFIRMATION_DETAIL;
      return {
        ...matched,
        id: cleanId || matched.id,
      };
    }

    const response = await apiClient.get<ApiResponse<ContractConfirmationDetail>>(
      ENDPOINTS.CONTRACT_CONFIRMATION.DETAIL(contractId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin hợp đồng cần kiểm tra từ máy chủ.');
    }
    return response.data.data;
  },

  acceptContractTerms: async (
    payload: AcceptContractTermsPayload
  ): Promise<AcceptContractTermsResponse> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const matched =
        MOCK_CONTRACT_CONFIRMATION_BY_ID[payload.contractId.trim().toLowerCase()] ??
        MOCK_CONTRACT_CONFIRMATION_DETAIL;
      const hasDeposit = matched.leaseSummary.depositAmount > 0;
      return {
        contractId: payload.contractId,
        contractCode: matched.contractCode,
        nextStatus: hasDeposit ? 'AWAITING_DEPOSIT' : 'DEPOSIT_CONFIRMED',
        acceptedAt: new Date().toISOString(),
        depositDeadlineHours: DEFAULT_DEPOSIT_DEADLINE_HOURS,
        message: hasDeposit
          ? `Đã xác nhận thông tin hợp đồng ${matched.contractCode}. Vui lòng hoàn tất thanh toán tiền cọc trong vòng ${DEFAULT_DEPOSIT_DEADLINE_HOURS} giờ.`
          : `Đã xác nhận thông tin hợp đồng ${matched.contractCode}. Hợp đồng sẵn sàng chuyển sang bước bàn giao phòng.`,
      };
    }

    const response = await apiClient.patch<ApiResponse<AcceptContractTermsResponse>>(
      ENDPOINTS.CONTRACT_CONFIRMATION.ACCEPT(payload.contractId),
      { isTermsConfirmed: payload.isTermsConfirmed }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được phản hồi xác nhận hợp đồng hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },

  requestContractRevision: async (
    payload: RequestContractRevisionPayload
  ): Promise<RequestContractRevisionResponse> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const matched =
        MOCK_CONTRACT_CONFIRMATION_BY_ID[payload.contractId.trim().toLowerCase()] ??
        MOCK_CONTRACT_CONFIRMATION_DETAIL;
      return {
        contractId: payload.contractId,
        contractCode: matched.contractCode,
        nextStatus: 'DRAFT',
        submittedNote: payload.note.trim(),
        requestedAt: new Date().toISOString(),
        message: `Đã gửi phản hồi yêu cầu chỉnh sửa hợp đồng ${matched.contractCode} tới chủ trọ ${matched.landlord.name}.`,
      };
    }

    const response = await apiClient.patch<ApiResponse<RequestContractRevisionResponse>>(
      ENDPOINTS.CONTRACT_CONFIRMATION.REQUEST_REVISION(payload.contractId),
      { note: payload.note.trim() }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được phản hồi yêu cầu chỉnh sửa hợp đồng từ máy chủ.');
    }
    return response.data.data;
  },
};

export default contractConfirmationApi;
