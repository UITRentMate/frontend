import type { ContractLifecycleStatus } from '@/features/contracts-deposits/types';

export type ContractResidentRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export type ResidentInvitationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

export type ResidentRemovalType =
  | 'SELF_LEAVE'
  | 'REMOVED_BY_PRIMARY_TENANT'
  | 'REMOVED_BY_LANDLORD';

export interface ResidentUserSummaryDTO {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface ContractResidentItemDTO {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  residentRole: ContractResidentRole;
  joinedAt: string | null;
}

export interface ContractPendingInvitationItemDTO {
  invitationId: string;
  status: 'PENDING';
  expiresAt: string;
  invitedUser: ResidentUserSummaryDTO;
  invitedBy: ResidentUserSummaryDTO;
}

export interface ContractResidentsResponse {
  contractId: string;
  contractStatus: ContractLifecycleStatus;
  room: {
    id: string;
    roomCode: string;
    maxOccupants: number;
    property: {
      id: string;
      name: string;
    };
  };
  currentOccupants: number;
  maxOccupants: number;
  remainingSlots: number;
  residents: ContractResidentItemDTO[];
  pendingInvitations: ContractPendingInvitationItemDTO[] | null;
}

export interface CreateResidentInvitationRequest {
  /** Email or VN phone number (0xxxxxxxxx). UUID is forbidden. */
  identifier: string;
}

export interface ResidentInvitationCreatedResponse {
  invitationId: string;
  contractId: string;
  status: 'PENDING';
  expiresAt: string;
  invitedUser: ResidentUserSummaryDTO;
  invitedBy: ResidentUserSummaryDTO;
}

export interface ResidentInvitationsQueryParams {
  status?: ResidentInvitationStatus;
  page?: number;
  limit?: number;
  pageSize?: number;
}

export interface ReceivedResidentInvitationItemDTO {
  invitationId: string;
  contractId: string;
  status: ResidentInvitationStatus;
  expiresAt: string;
  acceptedAt: string | null;
  room: {
    id: string;
    roomCode: string;
    maxOccupants: number;
    property: {
      id: string;
      name: string;
      address: string;
    };
  };
  invitedBy: ResidentUserSummaryDTO;
}

export interface PaginatedResidentInvitationsResponse {
  items: ReceivedResidentInvitationItemDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AcceptResidentInvitationResponse {
  invitationId: string;
  contractId: string;
  status: 'ACCEPTED';
  acceptedAt: string;
  resident: ContractResidentItemDTO;
  currentOccupants: number;
  maxOccupants: number;
}

export interface InvitationStatusActionResponse {
  invitationId: string;
  contractId: string;
  status: 'REJECTED' | 'CANCELLED';
}

export interface RemoveContractResidentResponse {
  contractId: string;
  userId: string;
  leftAt: string;
  removalType: ResidentRemovalType;
  currentOccupants: number;
  maxOccupants: number;
}
