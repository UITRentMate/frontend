import type {
  AdminAuditLogEntry,
  AdminDateRangeId,
  AdminKycApplication,
  AdminKycBusinessLicenseDocument,
  AdminKycChecklistState,
  AdminKycDocumentTab,
  AdminKycFilterTab,
  AdminKycIdCardDocument,
  AdminKycOwnershipDocument,
  AdminMutationAction,
  AdminOwnershipPage,
  AdminPortalOverview,
  AdminRegionId,
  AdminRegionOccupancy,
  AdminSafetyBreakdownItem,
  AdminTrendPoint,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from './models';

export interface AdminTrendChartProps {
  points: AdminTrendPoint[];
}

export interface AdminDonutChartProps {
  items: AdminSafetyBreakdownItem[];
  totalCount: number;
}

export interface AdminDashboardViewProps {
  overview: AdminPortalOverview;
  regionFilter: AdminRegionId;
  dateRange: AdminDateRangeId;
  isRefreshing: boolean;
  filteredRegions: AdminRegionOccupancy[];
  pendingKycCount: number;
  onChangeRegion: (region: AdminRegionId) => void;
  onChangeDateRange: (range: AdminDateRangeId) => void;
  onRefresh: () => void;
  onOpenKycQueue: () => void;
}

export interface AdminAuditLogModalProps {
  isOpen: boolean;
  logs: AdminAuditLogEntry[];
  onClose: () => void;
}

export interface AdminKycQueueViewProps {
  overview: AdminPortalOverview;
  applications: AdminKycApplication[];
  activeTab: AdminKycFilterTab;
  regionFilter: AdminRegionId;
  searchQuery: string;
  tabCounts: Record<AdminKycFilterTab, number>;
  isRefreshing: boolean;
  onChangeTab: (tab: AdminKycFilterTab) => void;
  onChangeRegion: (region: AdminRegionId) => void;
  onChangeSearch: (value: string) => void;
  onResetFilters: () => void;
  onRefresh: () => void;
  onSelectApplication: (kycId: string) => void;
}

export interface AdminKycDocumentViewerToolbarProps {
  zoomPercent: number;
  rotationDeg: number;
  showWatermark: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onRotate: () => void;
  onToggleWatermark: () => void;
  onOpenFullscreen: () => void;
}

export interface AdminKycIdCardPreviewProps {
  document: AdminKycIdCardDocument;
  applicantName: string;
  zoomPercent: number;
  rotationDeg: number;
  showWatermark: boolean;
  maskSensitiveId: boolean;
}

export interface AdminKycOwnershipPreviewProps {
  document: AdminKycOwnershipDocument;
  activePage: AdminOwnershipPage;
  roomCount: number;
  zoomPercent: number;
  rotationDeg: number;
  showWatermark: boolean;
  maskSensitiveId: boolean;
  onChangePage: (page: AdminOwnershipPage) => void;
}

export interface AdminKycLicensePreviewProps {
  document: AdminKycBusinessLicenseDocument;
  zoomPercent: number;
  rotationDeg: number;
  showWatermark: boolean;
  maskSensitiveId: boolean;
}

export interface AdminKycDetailViewProps {
  application: AdminKycApplication;
  activeDocumentTab: AdminKycDocumentTab;
  isPending: boolean;
  activeAction: AdminMutationAction | null;
  localError: string;
  onChangeDocumentTab: (tab: AdminKycDocumentTab) => void;
  onBackToQueue: () => void;
  onClearError: () => void;
  onSaveDraft: (input: SaveKycDraftInput) => Promise<boolean>;
  onApprove: (input: ApproveKycInput) => Promise<boolean>;
  onReject: (input: RejectKycInput) => Promise<boolean>;
}

export interface AdminKycRejectModalProps {
  isOpen: boolean;
  applicantName: string;
  kycCode: string;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (mode: 'reject' | 'needs_supplement', reason: string) => void;
}

export interface AdminKycChecklistCardProps {
  checklist: AdminKycChecklistState;
  internalNote: string;
  readOnly: boolean;
  roomCount: number;
  address: string;
  onToggleItem: (key: keyof AdminKycChecklistState) => void;
  onChangeNote: (value: string) => void;
}
