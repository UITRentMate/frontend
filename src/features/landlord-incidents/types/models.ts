export type LandlordIncidentStatus =
  | 'new'
  | 'in_progress'
  | 'awaiting_acceptance'
  | 'closed';

export type LandlordIncidentFilterTab = 'all' | LandlordIncidentStatus;

export type IncidentPriority = 'normal' | 'urgent';

export type IncidentCostBearer = 'landlord' | 'tenant' | 'undecided';

export type IncidentWorkspaceView =
  | 'dashboard'
  | 'create'
  | 'intake'
  | 'complete'
  | 'detail';

export interface IncidentMediaAttachment {
  id: string;
  fileName: string;
  fileSizeLabel: string;
  kind: 'image' | 'video';
  stage: 'before' | 'after';
  url: string;
  capturedAtLabel: string;
}

export interface IncidentTimelineStep {
  id: string;
  timeLabel: string;
  dateShortLabel: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface IncidentCostLineItem {
  id: string;
  label: string;
  amountVnd: number;
}

export interface IncidentAcceptanceReview {
  ratingStars: number;
  comment: string;
  reviewedAtLabel: string;
  deviceLabel: string;
}

export interface TechnicianDirectoryEntry {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  initials: string;
  badgeText: string;
}

export interface LandlordIncidentRoomOption {
  roomCode: string;
  floorLabel: string;
  areaLabel: string;
  tenantName: string;
  tenantPhone: string;
}

export interface LandlordIncidentTicket {
  id: string;
  ticketCode: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  areaLabel: string;
  propertyName: string;
  reporterName: string;
  reporterPhone: string;
  reportedAtLabel: string;
  createdAtLabel: string;
  sourceLabel: string;
  title: string;
  description: string;
  attachmentSummaryLabel: string;
  urgencyHintLabel?: string;
  priority: IncidentPriority;
  status: LandlordIncidentStatus;
  slaRemainingLabel?: string;
  scheduledSlotLabel?: string;
  technicianId?: string;
  technicianName?: string;
  technicianSpecialty?: string;
  technicianNote?: string;
  actionPlanNote?: string;
  estimatedCostVnd: number | null;
  actualCostVnd: number | null;
  costBearer: IncidentCostBearer;
  costBearerSummaryLabel: string;
  voucherCode?: string;
  settlementCode?: string;
  invoiceAttachmentName?: string;
  invoiceAttachmentMeta?: string;
  costLineItems: IncidentCostLineItem[];
  beforeMedia: IncidentMediaAttachment[];
  afterMedia: IncidentMediaAttachment[];
  acceptanceReview?: IncidentAcceptanceReview;
  timeline: IncidentTimelineStep[];
}

export interface LandlordIncidentsSummary {
  totalCount: number;
  newCount: number;
  inProgressCount: number;
  awaitingAcceptanceCount: number;
  closedCount: number;
  urgentOpenCount: number;
}

export interface LandlordIncidentsOverview {
  propertyName: string;
  totalRoomsCount: number;
  occupiedRoomsCount: number;
  summary: LandlordIncidentsSummary;
  tickets: LandlordIncidentTicket[];
  roomOptions: LandlordIncidentRoomOption[];
  technicians: TechnicianDirectoryEntry[];
}

export interface CreateLandlordIncidentInput {
  roomCode: string;
  priority: IncidentPriority;
  title: string;
  description: string;
  attachments: Array<{
    fileName: string;
    fileSizeLabel: string;
    kind: 'image' | 'video';
    url: string;
  }>;
}

export interface IntakeIncidentInput {
  ticketId: string;
  scheduledSlotLabel: string;
  technicianId: string;
  actionPlanNote: string;
  notifyTenantSms: boolean;
  asDraft?: boolean;
}

export interface CompleteIncidentInput {
  ticketId: string;
  actualCostVnd: number;
  costBearer: Exclude<IncidentCostBearer, 'undecided'>;
  afterPhotos: Array<{
    fileName: string;
    fileSizeLabel: string;
    url: string;
  }>;
  messageToTenant: string;
  asDraft?: boolean;
}

export interface AddTechnicianInput {
  name: string;
  specialty: string;
  phone: string;
}

export type IncidentMutationAction =
  | 'create'
  | 'intake'
  | 'complete'
  | 'remind-acceptance'
  | 'close-sla'
  | 'add-technician';
