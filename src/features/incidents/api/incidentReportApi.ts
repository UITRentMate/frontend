import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { formatIncidentReportDescription } from '../utils/incidentReportValidation';
import type {
  CreatedIncidentReport,
  CreateIncidentReportPayload,
  IncidentReportContractPage,
  IncidentReportRoom,
} from '../types';

export const incidentReportApi = {
  async getReportRooms(userId: string, signal: AbortSignal): Promise<IncidentReportRoom[]> {
    const rooms = new Map<string, IncidentReportRoom>();
    let totalPages = 1;

    for (let page = 1; page <= totalPages; page += 1) {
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

      for (const contract of result.items) {
        const room = contract.room;
        if (!room || rooms.has(room.id)) continue;
        rooms.set(room.id, {
          id: room.id,
          roomCode: room.roomCode,
          contractId: contract.id,
          contractCode: contract.contractCode,
          signedAt: contract.acceptedAt,
          propertyName: room.property.name,
          address: room.property.address,
          landlordName: contract.landlord?.fullName,
          reporterRole: contract.tenantId === userId ? 'PRIMARY_TENANT' : 'CO_RESIDENT',
        });
      }
      totalPages = result.totalPages;
    }

    return [...rooms.values()];
  },

  async createReport(payload: CreateIncidentReportPayload): Promise<CreatedIncidentReport> {
    const form = new FormData();
    form.append('roomId', payload.roomId);
    form.append('priority', payload.priority);
    form.append('title', payload.title.trim());
    form.append('description', formatIncidentReportDescription(payload.category, payload.description));
    for (const file of payload.attachments) form.append('attachments', file);

    const { data: response } = await apiClient.post<
      ApiResponse<CreatedIncidentReport> | CreatedIncidentReport
    >(ENDPOINTS.INCIDENTS.CREATE, form, {
      headers: { 'Content-Type': undefined },
    });
    const report = response && 'data' in response ? response.data : response;
    if (!report?.id || report.status !== 'OPEN') {
      throw new Error('Máy chủ chưa xác nhận báo cáo. Vui lòng kiểm tra danh sách trước khi gửi lại.');
    }
    return report;
  },
};
