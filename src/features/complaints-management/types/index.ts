export type ManagedComplaintStatus =
  | 'SUBMITTED'
  | 'INVESTIGATING'
  | 'NEED_MORE_INFO'
  | 'RESOLVED'
  | 'REJECTED';

export type ComplaintResolutionStatus = 'RESOLVED' | 'REJECTED';

export type ComplaintReasonCode =
  | 'UNRESOLVED_REPAIR_72H'
  | 'LIQUIDATION_DISPUTE'
  | 'FRAUD'
  | 'ILLEGAL_PRICE_CHANGE'
  | 'PROPERTY_MISREPRESENTATION'
  | 'OTHER';

export type ComplaintUserRole = 'TENANT' | 'LANDLORD' | 'ADMIN';

/** Privacy-by-Default: strictly no passwordHash, email, phone, or CCCD. */
export interface ComplaintUserSummaryDTO {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: ComplaintUserRole;
}

export interface ComplaintRoomSummaryDTO {
  id: string;
  roomCode: string;
  property: {
    id: string;
    name: string;
  };
}

export interface ComplaintOriginTicketSummaryDTO {
  id: string;
  title: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'AWAITING_CONFIRMATION' | 'CLOSED';
  createdAt: string;
}

export interface ComplaintContractSummaryDTO {
  id: string;
  status:
    | 'DRAFT'
    | 'PENDING_TENANT_CONFIRMATION'
    | 'AWAITING_DEPOSIT'
    | 'DEPOSIT_CONFIRMED'
    | 'ACTIVE'
    | 'RENEWED'
    | 'LIQUIDATING'
    | 'TERMINATED'
    | 'CANCELLED'
    | 'EXPIRED';
  startDate: string;
  endDate: string;
  liquidation: {
    id: string;
    status:
      | 'PENDING_TENANT_CONFIRMATION'
      | 'DISPUTED'
      | 'AWAITING_PAYMENT'
      | 'AWAITING_REFUND'
      | 'AWAITING_REFUND_CONFIRMATION'
      | 'CONFIRMED'
      | 'UNILATERALLY_LIQUIDATED';
  } | null;
}

export interface ComplaintEvidenceHistoryItemDTO {
  type: 'EVIDENCE_REQUESTED' | 'EVIDENCE_SUBMITTED';
  actorId: string | null;
  recipientUserId: string | null;
  message: string | null;
  evidenceUrl: string | null;
  createdAt: string;
}

export interface ManagedComplaintListItemDTO {
  id: string;
  subject: string;
  reason: string;
  status: ManagedComplaintStatus;
  reporter: ComplaintUserSummaryDTO;
  targetUser: ComplaintUserSummaryDTO | null;
  targetRoom: ComplaintRoomSummaryDTO | null;
  originTicketId: string | null;
  contractId: string | null;
  handledBy: ComplaintUserSummaryDTO | null;
  hasEvidence: boolean;
  hasExtraEvidence: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedComplaintDetailDTO {
  id: string;
  subject: string;
  reason: string;
  description: string | null;
  status: ManagedComplaintStatus;
  reporter: ComplaintUserSummaryDTO;
  targetUser: ComplaintUserSummaryDTO | null;
  targetRoom: ComplaintRoomSummaryDTO | null;
  originTicket: ComplaintOriginTicketSummaryDTO | null;
  contract: ComplaintContractSummaryDTO | null;
  evidenceUrl: string | null;
  evidenceRequestMessage: string | null;
  extraEvidenceUrl: string | null;
  evidenceNote: string | null;
  handledBy: ComplaintUserSummaryDTO | null;
  resolution: string | null;
  evidenceHistory: ComplaintEvidenceHistoryItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedManagedComplaintsResponse {
  items: ManagedComplaintListItemDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ManagedComplaintsListQueryParams {
  status?: ManagedComplaintStatus;
  contractId?: string;
  originTicketId?: string;
  keyword?: string;
  page?: number;
  limit?: number;
  pageSize?: number;
}

export interface CreateComplaintPayload {
  originTicketId?: string;
  contractId?: string;
  targetRoomId?: string;
  targetUserId?: string;
  reason: ComplaintReasonCode;
  subject: string;
  description: string;
  evidence?: File;
}

export interface SubmitComplaintEvidencePayload {
  evidence?: File;
  evidenceNote?: string;
}

export interface RequestComplaintEvidencePayload {
  recipientUserId: string;
  message: string;
}

export interface ResolveComplaintPayload {
  status: ComplaintResolutionStatus;
  resolution: string;
}
