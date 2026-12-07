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
  member: CoResidentItem;
  isExpanded: boolean;
  onToggleDetail: (memberId: string) => void;
}

export interface CoResidentsEmptyStateProps {
  contractId: string;
}

export interface CoResidentsListSectionProps {
  contractId: string;
  coResidents: CoResidentItem[];
  expandedMemberId: string | null;
  onToggleMemberDetail: (memberId: string) => void;
}
