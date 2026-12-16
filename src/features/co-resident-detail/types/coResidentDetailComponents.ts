import type {
  CoResidentDetailRoomContext,
  CoResidentProfileRecord,
} from './coResidentDetail.types';

export interface CoResidentDetailBreadcrumbHeaderProps {
  contractId: string;
}

export interface CoResidentContextSummaryCardProps {
  contractId: string;
  contractCode: string;
  primaryTenantName: string;
  room: CoResidentDetailRoomContext;
}

export interface CoResidentProfileCardProps {
  contractCode: string;
  resident: CoResidentProfileRecord;
}

export interface CoResidentAccessDeniedStateProps {
  contractId: string;
}
