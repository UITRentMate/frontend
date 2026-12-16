export type ContractTerminationLifecycleStatus =
  | 'ACTIVE'
  | 'EXPIRED'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'CANCELLED'
  | 'RENEWED'
  | 'DRAFT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'AWAITING_DEPOSIT'
  | 'DEPOSIT_CONFIRMED';

export type ContractTerminationViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type TerminationReasonCode =
  | ''
  | 'CONTRACT_EXPIRY'
  | 'RELOCATION'
  | 'ROOM_CHANGE'
  | 'FINANCIAL'
  | 'OTHER';

export interface TerminationReasonOption {
  value: TerminationReasonCode;
  label: string;
}

export type TerminationNoticeStatus = 'PENDING' | 'ACKNOWLEDGED' | 'LIQUIDATING';

export interface ContractTerminationParty {
  id: string;
  name: string;
}

export interface ContractTerminationRoom {
  id: string;
  roomCode: string;
  title: string;
  address: string;
}

export interface ExistingTerminationNotice {
  id: string;
  status: TerminationNoticeStatus;
  plannedMoveout: string;
  reasonLabel: string | null;
  note: string | null;
  isShortNotice: boolean;
  submittedAt: string;
}

export interface ContractTerminationContext {
  id: string;
  contractCode: string;
  status: ContractTerminationLifecycleStatus;
  viewerRole: ContractTerminationViewerRole;
  minimumNoticeDays: number;
  room: ContractTerminationRoom;
  primaryTenant: ContractTerminationParty;
  landlord: ContractTerminationParty;
  startDate: string;
  endDate: string;
  durationMonths: number;
  paperSignedDate: string;
  monthlyRent: number;
  depositAmount: number;
  hasLiquidationStatement: boolean;
  settlementStatusNote: string;
  activeNotice: ExistingTerminationNotice | null;
}

export interface CreateTerminationNoticePayload {
  contractId: string;
  plannedMoveout: string;
  reasonCode?: TerminationReasonCode;
  reasonLabel?: string;
  note?: string;
}

export interface CreateTerminationNoticeResponse {
  noticeId: string;
  contractId: string;
  contractCode: string;
  status: 'PENDING';
  plannedMoveout: string;
  reasonLabel: string | null;
  note: string | null;
  isShortNotice: boolean;
  submittedAt: string;
  message: string;
}
