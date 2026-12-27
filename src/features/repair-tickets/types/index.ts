export type RepairTicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'AWAITING_CONFIRMATION'
  | 'CLOSED';

export type RepairTicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type RepairCostBearer = 'LANDLORD' | 'TENANT';

export type RepairAttachmentStage =
  | 'INITIAL'
  | 'COMPLETION'
  | 'REOPEN_EVIDENCE';

export interface RepairUserSummaryDTO {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface RepairPropertySummaryDTO {
  id: string;
  name: string;
  address: string;
}

export interface RepairRoomSummaryDTO {
  id: string;
  roomCode: string;
}

export interface RepairAttachmentItemDTO {
  id: string;
  fileUrl: string;
  stage: RepairAttachmentStage;
  reason: string | null;
  uploadedBy: RepairUserSummaryDTO;
}

export interface RepairAttachmentsByStageDTO {
  INITIAL: RepairAttachmentItemDTO[];
  COMPLETION: RepairAttachmentItemDTO[];
  REOPEN_EVIDENCE: RepairAttachmentItemDTO[];
}

export interface RepairReopenHistoryItemDTO {
  actorId: string | null;
  reason: string;
  reopenedAt: string;
  attachmentCount: number;
}

export interface RepairTicketListItemDTO {
  id: string;
  property: RepairPropertySummaryDTO;
  room: RepairRoomSummaryDTO | null;
  createdBy: RepairUserSummaryDTO;
  title: string;
  priority: RepairTicketPriority;
  status: RepairTicketStatus;
  scheduledAt: string | null;
  completedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  canEscalateToComplaint: boolean;
  autoCloseAt: string | null;
  attachmentCount: number;
  thumbnailUrl: string | null;
}

export interface RepairTicketDetailDTO {
  id: string;
  property: RepairPropertySummaryDTO;
  room: RepairRoomSummaryDTO | null;
  createdBy: RepairUserSummaryDTO;
  title: string;
  description: string;
  priority: RepairTicketPriority;
  status: RepairTicketStatus;
  resolutionPlan: string | null;
  repairCost: number | null;
  costBearer: RepairCostBearer | null;
  billedInvoiceId?: string | null;
  scheduledAt: string | null;
  completedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  canEscalateToComplaint: boolean;
  autoCloseAt: string | null;
  latestRejectionReason: string | null;
  reopenHistory: RepairReopenHistoryItemDTO[];
  attachments: RepairAttachmentItemDTO[];
  attachmentsByStage: RepairAttachmentsByStageDTO;
}

export interface PaginatedRepairTicketsResponse {
  items: RepairTicketListItemDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RepairTicketsListQueryParams {
  status?: RepairTicketStatus;
  priority?: RepairTicketPriority;
  propertyId?: string;
  roomId?: string;
  page?: number;
  limit?: number;
  pageSize?: number;
}

export interface CreateRepairTicketPayload {
  roomId?: string;
  propertyId?: string;
  title: string;
  description: string;
  priority?: RepairTicketPriority;
  attachments: File[];
}

export interface AcceptRepairTicketPayload {
  resolutionPlan: string;
  scheduledAt: string;
}

export interface CompleteRepairTicketPayload {
  attachments: File[];
  repairCost?: number;
  costBearer?: RepairCostBearer;
}

export interface RejectRepairCompletionPayload {
  reason: string;
  attachments?: File[];
}
