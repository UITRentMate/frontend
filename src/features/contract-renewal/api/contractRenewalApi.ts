import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import {
  MOCK_CONTRACT_RENEWAL_BY_ID,
  MOCK_CONTRACT_RENEWAL_CONTEXT,
} from '../services/mockData';
import { calculateEstimatedRenewalDuration } from '../utils/validation';
import type {
  CancelContractRenewalPayload,
  CancelContractRenewalResponse,
  ContractRenewalContext,
  CreateContractRenewalPayload,
  CreateContractRenewalResponse,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CONTRACT_RENEWAL_MOCK === 'true';

export const contractRenewalApi = {
  getContractRenewalContext: async (contractId: string): Promise<ContractRenewalContext> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const cleanId = contractId.trim();
      const normalizedKey = cleanId.toLowerCase();
      const matched =
        MOCK_CONTRACT_RENEWAL_BY_ID[normalizedKey] ?? MOCK_CONTRACT_RENEWAL_CONTEXT;
      return {
        ...matched,
        id: cleanId || matched.id,
      };
    }

    const response = await apiClient.get<ApiResponse<ContractRenewalContext>>(
      ENDPOINTS.CONTRACT_RENEWAL.DETAIL(contractId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin hợp đồng hiện tại từ máy chủ.');
    }
    return response.data.data;
  },

  createContractRenewal: async (
    payload: CreateContractRenewalPayload
  ): Promise<CreateContractRenewalResponse> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const matched =
        MOCK_CONTRACT_RENEWAL_BY_ID[payload.contractId.trim().toLowerCase()] ??
        MOCK_CONTRACT_RENEWAL_CONTEXT;
      const durationLabel =
        calculateEstimatedRenewalDuration(matched.endDate, payload.proposedEndDate) ??
        `đến ${payload.proposedEndDate.trim()}`;
      const cleanNote = payload.note?.trim() ? payload.note.trim() : null;
      return {
        renewalId: `ren-${Date.now()}`,
        contractId: payload.contractId,
        contractCode: matched.contractCode,
        status: 'PENDING',
        proposedEndDate: payload.proposedEndDate.trim(),
        estimatedDurationLabel: durationLabel,
        note: cleanNote,
        submittedAt: new Date().toISOString(),
        message: `Đã gửi đề nghị gia hạn hợp đồng ${matched.contractCode} đến chủ trọ ${matched.landlord.name} để xem xét.`,
      };
    }

    const response = await apiClient.post<ApiResponse<CreateContractRenewalResponse>>(
      ENDPOINTS.CONTRACT_RENEWAL.RENEWALS(payload.contractId),
      {
        proposedEndDate: payload.proposedEndDate.trim(),
        note: payload.note?.trim() || undefined,
      }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được phản hồi tạo đề nghị gia hạn hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },

  cancelContractRenewal: async (
    payload: CancelContractRenewalPayload
  ): Promise<CancelContractRenewalResponse> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        renewalId: payload.renewalId,
        contractId: payload.contractId,
        status: 'CANCELLED',
        cancelledAt: new Date().toISOString(),
        message: 'Đã hủy đề nghị gia hạn đang chờ duyệt.',
      };
    }

    const response = await apiClient.patch<ApiResponse<CancelContractRenewalResponse>>(
      ENDPOINTS.CONTRACT_RENEWAL.CANCEL(payload.contractId, payload.renewalId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được phản hồi hủy đề nghị gia hạn từ máy chủ.');
    }
    return response.data.data;
  },
};

export default contractRenewalApi;
