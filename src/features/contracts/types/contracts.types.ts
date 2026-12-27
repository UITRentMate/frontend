export type ContractStatus =
  | 'ACTIVE'
  | 'DEPOSIT_CONFIRMED'
  | 'AWAITING_DEPOSIT'
  | 'PENDING_TENANT_CONFIRMATION'
  | 'DRAFT'
  | 'EXPIRED'
  | 'LIQUIDATING'
  | 'TERMINATED'
  | 'RENEWED'
  | 'CANCELLED';

export type ContractFilterStatus = 'ALL' | ContractStatus;

export type ContractViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'LANDLORD';

export type ContractDepositSummaryMode =
  | 'PRESERVED_ACTIVE'
  | 'PRESERVED_PENDING_SIGN'
  | 'EXPECTED_CONFIRMATION'
  | 'CO_RESIDENT_NOTE'
  | 'SETTLED_NOTE'
  | 'REFUNDED_CANCELLED_NOTE'
  | 'CLOSED_NO_DEPOSIT';

export interface ContractStatusFilterOption {
  value: ContractFilterStatus;
  label: string;
}

export interface ContractStatusVisualMeta {
  label: string;
  pillClassName: string;
  dotClassName: string;
}

export interface ContractRoleBadgeMeta {
  label: string;
  badgeClassName: string;
}

export interface ContractListItem {
  id: string;
  contractCode: string;
  roomId: string;
  roomTitle: string;
  address: string;
  landlordName: string;
  viewerRole: ContractViewerRole;
  status: ContractStatus;
  requiresTenantReview?: boolean;
  startDate: string;
  endDate: string;
  durationMonths: number;
  monthlyRent: number;
  depositAmount: number;
  depositSummaryMode?: ContractDepositSummaryMode;
}

export interface ContractListQueryParams {
  page?: number;
  limit?: number;
  status?: ContractFilterStatus;
  search?: string;
}

export interface ContractListResponse {
  items: ContractListItem[];
  page: number;
  limit: number;
  total: number;
}

export type ContractPaginationItem =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: 'start' | 'end' };
