import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_COMPLAINT_DETAILS_BY_ID } from '../services/mockData';
import {
  findMockComplaintDetailById,
  normalizeComplaintDetailId,
  normalizeComplaintDetailRecord,
} from '../utils/validation';
import type { ComplaintDetailRecord } from '../types';

const useMock =
  import.meta.env.DEV &&
  (import.meta.env.VITE_COMPLAINT_DETAIL_MOCK === 'true' ||
    (import.meta.env.VITE_COMPLAINT_DETAIL_MOCK !== 'false' &&
      import.meta.env.VITE_COMPLAINTS_MOCK === 'true'));

/**
 * API service for retrieving individual customer complaint details.
 */
export const complaintDetailApi = {
  /**
   * Fetches full complaint metadata, linked incident summary, attachments, and room context by ID or code.
   */
  async getComplaintDetail(complaintId: string): Promise<ComplaintDetailRecord> {
    const cleanId = normalizeComplaintDetailId(complaintId);
    if (!cleanId) {
      throw {
        statusCode: 400,
        message: 'Mã định danh khiếu nại không hợp lệ.',
      };
    }

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const matched = findMockComplaintDetailById(MOCK_COMPLAINT_DETAILS_BY_ID, cleanId);
      if (!matched) {
        throw {
          statusCode: 404,
          message: 'Không tìm thấy khiếu nại hoặc bạn không có quyền truy cập khiếu nại này.',
        };
      }
      return structuredClone(matched);
    }

    const response = await apiClient.get<ApiResponse<ComplaintDetailRecord>>(
      ENDPOINTS.COMPLAINTS.DETAIL(cleanId)
    );
    return normalizeComplaintDetailRecord(response.data?.data);
  },
};

export default complaintDetailApi;
