import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { MOCK_INCIDENT_REPORT_ROOMS } from '../services/mockData';
import { formatIncidentReportDescription } from '../utils/incidentReportValidation';
import type {
  CreatedIncidentReport,
  CreateIncidentReportPayload,
  IncidentReportContractPage,
  IncidentReportRoom,
} from '../types';

const useMock = import.meta.env.DEV && import.meta.env.VITE_INCIDENTS_MOCK === 'true';
const MAX_CONTRACT_PAGES = 20;

export const incidentReportApi = {
  async getReportRooms(userId: string, signal?: AbortSignal): Promise<IncidentReportRoom[]> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return MOCK_INCIDENT_REPORT_ROOMS;
    }

    const rooms = new Map<string, IncidentReportRoom>();
    let totalPages = 1;

    for (let page = 1; page <= totalPages && page <= MAX_CONTRACT_PAGES; page += 1) {
      const { data: response } = await apiClient.get<
        ApiResponse<IncidentReportContractPage> | IncidentReportContractPage
      >(ENDPOINTS.CONTRACTS.LIST, {
        params: { status: 'ACTIVE', page, pageSize: 50 },
        signal,
      });
      const result = response && 'data' in response ? response.data : response;
      if (!Array.isArray(result?.items) || !Number.isInteger(result.totalPages) || result.totalPages < 0) {
        throw new Error('Không nhận được danh sách phòng thuê hợp lệ.');
      }

      if (result.items.length === 0) break;

      for (const contract of result.items) {
        const room = contract.room;
        if (!room?.id || rooms.has(room.id)) continue;
        rooms.set(room.id, {
          id: room.id,
          roomCode: room.roomCode,
          contractId: contract.id,
          contractCode: contract.contractCode,
          signedAt: contract.acceptedAt,
          propertyName: room.property?.name?.trim() || 'Khu trọ đang thuê',
          address: room.property?.address,
          landlordName: contract.landlord?.fullName,
          reporterRole: contract.tenantId === userId ? 'PRIMARY_TENANT' : 'CO_RESIDENT',
        });
      }
      totalPages = result.totalPages;
    }

    return [...rooms.values()];
  },

  async createReport(payload: CreateIncidentReportPayload): Promise<CreatedIncidentReport> {
    const trimmedTitle = payload.title.trim();

    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return {
        id: `INC-${Date.now().toString().slice(-6)}`,
        title: trimmedTitle,
        status: 'OPEN',
      };
    }

    const form = new FormData();
    form.append('roomId', payload.roomId);
    form.append('priority', payload.priority);
    form.append('title', trimmedTitle);
    form.append('description', formatIncidentReportDescription(payload.category, payload.description));
    for (const file of payload.attachments) form.append('attachments', file);

    const { data: response } = await apiClient.postForm<
      ApiResponse<CreatedIncidentReport> | CreatedIncidentReport
    >(ENDPOINTS.INCIDENTS.CREATE, form);
    const report = response && 'data' in response ? response.data : response;
    if (!report?.id || typeof report.id !== 'string' || !report.id.trim()) {
      throw new Error('Máy chủ chưa xác nhận báo cáo. Vui lòng kiểm tra danh sách trước khi gửi lại.');
    }
    return {
      ...report,
      id: report.id.trim(),
      title: typeof report.title === 'string' && report.title.trim() ? report.title.trim() : trimmedTitle,
    };
  },
};
