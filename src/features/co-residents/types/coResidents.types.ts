export type CoResidentContractStatus =
  | 'DRAFT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'AWAITING_DEPOSIT'
  | 'DEPOSIT_CONFIRMED'
  | 'ACTIVE'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'RENEWED';

export type CoResidentViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type CoResidentRole = 'CO_RESIDENT';

export type CoResidentOccupancyStatus = 'ACTIVE' | 'MOVED_OUT';

export interface CoResidentRoomSummary {
  id: string;
  roomCode: string;
  title: string;
  address: string;
  maxOccupants: number;
  currentOccupants: number;
}

export interface CoResidentPrimaryTenantSummary {
  id: string;
  name: string;
}

export interface CoResidentItem {
  id: string;
  fullName: string;
  role: CoResidentRole;
  phone: string;
  joinedDate: string;
  status: CoResidentOccupancyStatus;
  relationshipLabel?: string;
  avatarUrl?: string | null;
}

export interface ContractCoResidentsOverview {
  contractId: string;
  contractCode: string;
  contractStatus: CoResidentContractStatus;
  viewerRole: CoResidentViewerRole;
  room: CoResidentRoomSummary;
  primaryTenant: CoResidentPrimaryTenantSummary;
  coResidents: CoResidentItem[];
}
