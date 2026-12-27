import type { CoResidentItem, CoResidentRoomSummary } from './coResidents.types';

export interface CoResidentsBreadcrumbHeaderProps {
  contractId: string;
}

export interface CoResidentsRoomSummaryCardProps {
  contractId: string;
  contractCode: string;
  primaryTenantName: string;
  room: CoResidentRoomSummary;
  coResidentCount: number;
}

export interface CoResidentCardProps {
  contractId: string;
  member: CoResidentItem;
}

export interface CoResidentsEmptyStateProps {
  contractId: string;
}

export interface CoResidentsListSectionProps {
  contractId: string;
  coResidents: CoResidentItem[];
}
