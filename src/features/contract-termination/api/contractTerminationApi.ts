import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import {
  MOCK_CONTRACT_TERMINATION_BY_ID,
  MOCK_CONTRACT_TERMINATION_CONTEXT,
} from '../services/mockData';
import { isShortNoticeMoveout } from '../utils/validation';
import type {
  ContractTerminationContext,
  CreateTerminationNoticePayload,
  CreateTerminationNoticeResponse,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_CONTRACT_TERMINATION_MOCK === 'true';

export const contractTerminationApi = {
  getTerminationContext: async (contractId: string): Promise<ContractTerminationContext> => {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const cleanId = contractId.trim();
      const normalizedKey = cleanId.toLowerCase();
      const matched =
        MOCK_CONTRACT_TERMINATION_BY_ID[normalizedKey] ?? MOCK_CONTRACT_TERMINATION_CONTEXT;
      return {
        ...matched,
        id: cleanId || matched.id,
      };
    }

    const response = await apiClient.get<ApiResponse<ContractTerminationContext>>(
      ENDPOINTS.CONTRACT_TERMINATION.DETAIL(contractId)
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được thông tin hợp đồng cần trả phòng từ máy chủ.');
    }
    return response.data.data;
  },

  createTerminationNotice: async (
    payload: CreateTerminationNoticePayload
  ): Promise<CreateTerminationNoticeResponse> => {
    const trimmedDate = payload.plannedMoveout.trim();
    const combinedReason = [payload.reasonLabel?.trim(), payload.note?.trim()]
      .filter(Boolean)
      .join(' — ');

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const matched =
        MOCK_CONTRACT_TERMINATION_BY_ID[payload.contractId.trim().toLowerCase()] ??
        MOCK_CONTRACT_TERMINATION_CONTEXT;
      const shortNotice = isShortNoticeMoveout(trimmedDate, matched.minimumNoticeDays);
      return {
        noticeId: `term-${Date.now()}`,
        contractId: payload.contractId,
        contractCode: matched.contractCode,
        status: 'PENDING',
        plannedMoveout: trimmedDate,
        reasonLabel: payload.reasonLabel?.trim() || null,
        note: payload.note?.trim() || null,
        isShortNotice: shortNotice,
        submittedAt: new Date().toISOString(),
        message: shortNotice
          ? `Đã gửi thông báo trả phòng cho hợp đồng ${matched.contractCode} (ghi nhận báo trước dưới ${matched.minimumNoticeDays} ngày). Chủ trọ ${matched.landlord.name} sẽ đối soát khi bàn giao.`
          : `Đã gửi thông báo trả phòng cho hợp đồng ${matched.contractCode} đến chủ trọ ${matched.landlord.name} đúng thời hạn quy định.`,
      };
    }

    const response = await apiClient.post<ApiResponse<CreateTerminationNoticeResponse>>(
      ENDPOINTS.CONTRACT_TERMINATION.NOTICES(payload.contractId),
      {
        plannedMoveout: trimmedDate,
        reasonCode: payload.reasonCode || undefined,
        reason: combinedReason || undefined,
      }
    );
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Không nhận được phản hồi gửi thông báo trả phòng hợp lệ từ máy chủ.');
    }
    return response.data.data;
  },
};

export default contractTerminationApi;
