import { MOCK_INCIDENTS } from './mockData';
import type { InspectionDecision, RepairTicketDetail, RepairTicketStatus } from '../types';

const mockStatuses: Record<(typeof MOCK_INCIDENTS)[number]['status'], RepairTicketStatus> = {
  NEW: 'OPEN', IN_PROGRESS: 'IN_PROGRESS', PENDING_INSPECTION: 'AWAITING_CONFIRMATION', CLOSED: 'CLOSED',
};

function asIso(date: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(date.trim());
  if (!match) return new Date().toISOString();
  const [, rawDay, rawMonth, year, rawHour = '00', minute = '00'] = match;
  return `${year}-${rawMonth.padStart(2, '0')}-${rawDay.padStart(2, '0')}T${rawHour.padStart(2, '0')}:${minute}:00+07:00`;
}

const demoDetails = new Map<string, RepairTicketDetail>();

export function resetMockIncidentDetailData(): void {
  demoDetails.clear();
}

export function getMockIncidentDetail(id: string): RepairTicketDetail {
  const saved = demoDetails.get(id);
  if (saved) return saved;
  const item = MOCK_INCIDENTS.find((incident) => incident.id === id);
  if (!item) throw new Error('Không tìm thấy sự cố.');
  const isLock = item.id === 'inc-2027-003';
  const isPending = item.status === 'PENDING_INSPECTION';
  return {
    id,
    incidentCode: item.incidentCode,
    categoryLabel: item.categoryLabel,
    title: item.title,
    description: isLock
      ? 'Khóa cửa phòng khó sử dụng, chìa khóa cắm vào rất nặng tay, có nguy cơ kẹt cứng. Tôi đã xịt RP7 nhưng nút bi bên trong vẫn kẹt ở mỗi vòng xoay.'
      : item.description,
    status: mockStatuses[item.status],
    property: { id: 'property-ag', name: 'Khu trọ An Gia', address: '285/12 Cách Mạng Tháng 8, Phường 12, Quận 10' },
    room: { id: item.roomId, roomCode: 'AG-302 (Tầng 3)' },
    viewerRole: item.viewerRole,
    contract: { id: 'contract-rm-ctr-001', code: item.contractCode, tenantId: 'mock-tenant' },
    landlordName: 'Nguyễn Văn An',
    createdBy: { id: 'mock-tenant', fullName: 'Nguyễn Minh Hoàng' },
    createdAt: asIso(item.reportedAt),
    completedAt: isPending ? '2027-02-23T15:20:00+07:00' : null,
    scheduledAt: isLock ? '2027-02-23T08:30:00+07:00' : null,
    closedAt: null,
    autoCloseAt: item.inspectionDeadline ? asIso(item.inspectionDeadline) : null,
    resolutionPlan: isLock ? 'Thợ khóa kiểm tra ổ khóa và thay cụm ruột khóa bị kẹt.' : null,
    repairCost: isPending ? 0 : null,
    costBearer: isPending ? 'LANDLORD' : null,
    keyHandoverNote: isPending ? '03 chìa dự phòng' : undefined,
    completionNote: isPending ? 'Không phát sinh chi phí sửa chữa đối với người thuê.' : undefined,
    canEscalateToComplaint: item.status === 'NEW' && (item.hoursOpen ?? 0) >= 72,
    latestRejectionReason: null,
    reopenHistory: [],
    attachments: isLock ? [
      { id: 'lock', fileUrl: '/incident-detail/door-lock.jpg', stage: 'INITIAL', fileName: 'O_khoa_truoc_phong_AG302.jpg', fileSizeLabel: '184 KB' },
      { id: 'handle', fileUrl: '/incident-detail/door-handle.jpg', stage: 'INITIAL', fileName: 'Tay_nam_va_chot_khoa.jpg', fileSizeLabel: '26 KB' },
    ] : [],
  };
}

export function inspectMockIncident(id: string, decision: InspectionDecision): RepairTicketDetail {
  const ticket = getMockIncidentDetail(id);
  if (ticket.status !== 'AWAITING_CONFIRMATION') throw new Error('Phiếu này không còn chờ nghiệm thu.');
  const now = new Date().toISOString();
  const next: RepairTicketDetail = decision.kind === 'confirm'
    ? { ...ticket, status: 'CLOSED', closedAt: now, autoCloseAt: null }
    : {
        ...ticket, status: 'IN_PROGRESS', completedAt: null, autoCloseAt: null,
        repairCost: null, costBearer: null, keyHandoverNote: undefined, completionNote: undefined,
        latestRejectionReason: decision.reason,
        reopenHistory: [...ticket.reopenHistory, { reopenedAt: now, reason: decision.reason }],
      };
  demoDetails.set(id, next);
  const item = MOCK_INCIDENTS.find((incident) => incident.id === id);
  if (item) {
    item.status = decision.kind === 'confirm' ? 'CLOSED' : 'IN_PROGRESS';
    item.inspectionDeadline = null;
  }
  return next;
}
