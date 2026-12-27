export type CoResidentDetailContractStatus =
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

export type CoResidentDetailViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type CoResidentMemberRole = 'CO_RESIDENT';

export type CoResidentRecordStatus = 'ACTIVE' | 'MOVED_OUT';

export interface CoResidentDetailRoomContext {
  id: string;
  roomCode: string;
  title: string;
  address: string;
}

export interface CoResidentDetailPrimaryTenantContext {
  id: string;
  name: string;
}

export interface CoResidentProfileRecord {
  id: string;
  fullName: string;
  role: CoResidentMemberRole;
  phone: string;
  joinedDate: string;
  status: CoResidentRecordStatus;
  authorityScopeNote?: string;
  avatarUrl?: string | null;
}

export interface CoResidentDetailOverview {
  contractId: string;
  contractCode: string;
  contractStatus: CoResidentDetailContractStatus;
  viewerRole: CoResidentDetailViewerRole;
  room: CoResidentDetailRoomContext;
  primaryTenant: CoResidentDetailPrimaryTenantContext;
  resident: CoResidentProfileRecord;
}
