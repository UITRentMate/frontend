import type {
  AddResidentToRoomInput,
  LandlordResidentItem,
  LandlordResidentMutationAction,
  LandlordResidentTab,
  LandlordResidentsOverview,
  RemoveResidentInput,
  ResidentCandidateAccount,
  ResidentFloorFilter,
  ResidentRoomOption,
} from './models';

export interface ResidentsHeroBannerProps {
  onOpenAddResident: () => void;
  onExportResidenceList: () => void;
}

export interface ResidentsKpiStripProps {
  overview: LandlordResidentsOverview;
  onSelectTab: (tab: LandlordResidentTab) => void;
  onFilterVacantRooms: () => void;
}

export interface ResidentsToolbarProps {
  activeTab: LandlordResidentTab;
  tabCounts: Record<LandlordResidentTab, number>;
  searchQuery: string;
  floorFilter: ResidentFloorFilter;
  onTabChange: (tab: LandlordResidentTab) => void;
  onSearchChange: (value: string) => void;
  onFloorFilterChange: (value: ResidentFloorFilter) => void;
  onResetFilters: () => void;
}

export interface ResidentsTableProps {
  residents: LandlordResidentItem[];
  roomsByCode: Record<string, ResidentRoomOption>;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  selectedIds: string[];
  pendingActionsByTarget: Record<string, LandlordResidentMutationAction>;
  onToggleSelect: (residentId: string) => void;
  onToggleSelectAllVisible: () => void;
  onClearSelection: () => void;
  onExportSelected: () => void;
  onOpenDetail: (residentId: string) => void;
  onOpenCt01Modal: (residentId: string) => void;
  onOpenAddRoommate: (roomCode: string) => void;
  onRemindCccd: (residentId: string) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}

export interface AddResidentModalProps {
  isOpen: boolean;
  initialRoomCode?: string;
  rooms: ResidentRoomOption[];
  candidates: ResidentCandidateAccount[];
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (input: AddResidentToRoomInput) => void;
}

export interface ResidentDetailDrawerProps {
  resident: LandlordResidentItem | null;
  room: ResidentRoomOption | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onMarkRegistered: (residentId: string) => void;
  onRemindCccd: (residentId: string) => void;
  onConfirmRemove: (input: RemoveResidentInput) => void;
}

export interface Ct01FormPreviewModalProps {
  resident: LandlordResidentItem | null;
  room: ResidentRoomOption | null;
  propertyName: string;
  isPending: boolean;
  onClose: () => void;
  onMarkSubmitted: (residentId: string) => void;
}
