import type { User } from '@/types';

export type RepairTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'AWAITING_CONFIRMATION' | 'CLOSED';
export type RepairEvidenceStage = 'INITIAL' | 'COMPLETION' | 'REOPEN_EVIDENCE';

export interface RepairEvidence {
  id: string;
  fileUrl: string;
  stage: RepairEvidenceStage;
  fileName?: string;
  fileSizeLabel?: string;
}

export interface RepairTicketDetail {
  id: string;
  title: string;
  description: string;
  status: RepairTicketStatus;
  property: { id: string; name: string; address: string };
  room: { id: string; roomCode: string } | null;
  createdBy: { id: string; fullName: string };
  createdAt: string;
  scheduledAt: string | null;
  completedAt: string | null;
  closedAt: string | null;
  autoCloseAt: string | null;
  resolutionPlan: string | null;
  repairCost: number | null;
  costBearer: 'LANDLORD' | 'TENANT' | null;
  canEscalateToComplaint: boolean;
  latestRejectionReason: string | null;
  reopenHistory: Array<{ reopenedAt: string; reason: string }>;
  attachments: RepairEvidence[];
  incidentCode?: string;
  categoryLabel?: string;
  viewerRole?: 'PRIMARY_TENANT' | 'CO_RESIDENT';
  canInspect?: boolean;
  contract?: { id: string; code: string; tenantId?: string };
  landlordName?: string;
  keyHandoverNote?: string;
  completionNote?: string;
}

export type InspectionDecision = { kind: 'confirm' } | { kind: 'reject'; reason: string };

export interface IncidentDetailProps {
  incidentId: string;
}

export interface IncidentDetailContentProps {
  ticket: RepairTicketDetail;
  user: User;
}

export interface IncidentEvidenceProps {
  files: RepairEvidence[];
  stage: RepairEvidenceStage;
}

export interface IncidentInspectionProps {
  ticket: RepairTicketDetail;
  userId: string;
  canInspect: boolean;
}

export interface IncidentTicketProps {
  ticket: RepairTicketDetail;
}
