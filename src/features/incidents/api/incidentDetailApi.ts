import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { validateRepairRejection } from '../utils/incidentDetail';
import type { InspectionDecision, RepairTicketDetail } from '../types';

type TicketResponse = ApiResponse<RepairTicketDetail> | RepairTicketDetail;

function readTicket(response: TicketResponse): RepairTicketDetail {
  const ticket = response && 'data' in response ? response.data : response;
  if (!ticket?.id || !ticket.property || !ticket.createdBy || !Array.isArray(ticket.attachments)) {
    throw new Error('Máy chủ không trả về thông tin sự cố hợp lệ.');
  }
  return {
    ...ticket,
    description: typeof ticket.description === 'string' ? ticket.description : '',
    property: {
      ...ticket.property,
      name: typeof ticket.property.name === 'string' ? ticket.property.name : '',
      address: typeof ticket.property.address === 'string' ? ticket.property.address : '',
    },
    repairCost:
      typeof ticket.repairCost === 'number' && Number.isFinite(ticket.repairCost)
        ? ticket.repairCost
        : null,
    reopenHistory: Array.isArray(ticket.reopenHistory) ? ticket.reopenHistory : [],
  };
}

const useMock = import.meta.env.DEV && import.meta.env.VITE_INCIDENTS_MOCK === 'true';

export const incidentDetailApi = {
  async getDetail(id: string, signal?: AbortSignal): Promise<RepairTicketDetail> {
    if (useMock) {
      const { getMockIncidentDetail } = await import('../services/mockIncidentDetailData');
      return getMockIncidentDetail(id);
    }
    const { data } = await apiClient.get<TicketResponse>(ENDPOINTS.INCIDENTS.DETAIL(id), { signal });
    return readTicket(data);
  },

  async inspect(id: string, decision: InspectionDecision): Promise<RepairTicketDetail> {
    if (decision.kind === 'reject') {
      const error = validateRepairRejection(decision.reason);
      if (error) throw new Error(error);
      decision = { ...decision, reason: decision.reason.trim() };
    }
    if (useMock) {
      const { inspectMockIncident } = await import('../services/mockIncidentDetailData');
      return inspectMockIncident(id, decision);
    }
    const { data } = decision.kind === 'confirm'
      ? await apiClient.patch<TicketResponse>(ENDPOINTS.INCIDENTS.CONFIRM(id))
      : await apiClient.patch<TicketResponse>(ENDPOINTS.INCIDENTS.REJECT(id), { reason: decision.reason });
    return readTicket(data);
  },
};
