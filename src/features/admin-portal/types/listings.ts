export type AdminListingStatus =
  | 'active'
  | 'hidden_by_landlord'
  | 'hidden_by_admin';

export type AdminListingStatusFilter = 'all' | AdminListingStatus | 'reported';

export type AdminListingReportFilter = 'all' | 'has_reports' | 'no_reports';

export type AdminListingReportStatus = 'pending' | 'reviewed';

export type AdminListingModerationMode = 'force_hide' | 'restore';

export interface AdminListingImage {
  id: string;
  url: string;
  caption: string;
}

export interface AdminListingUtilityFee {
  id: string;
  label: string;
  value: string;
  tone?: 'neutral' | 'eco';
}

export interface AdminListingLandlordSummary {
  userId?: string;
  partnerCode: string;
  fullName: string;
  phone: string;
  email: string;
  joinedAtLabel: string;
  rating: number;
  reviewCount: number;
  isKycVerified: boolean;
  totalListings: number;
  rentedRoomsCount: number;
}

export interface AdminListingReportItem {
  id: string;
  code: string;
  title: string;
  categoryLabel: string;
  categoryTone: 'danger' | 'warning';
  status: AdminListingReportStatus;
  reporterName: string;
  reporterMeta: string;
  submittedAtLabel: string;
  description: string;
  evidenceImages: AdminListingImage[];
  reviewNote?: string;
}

export interface AdminListingHistoryItem {
  id: string;
  timeLabel: string;
  actorLabel: string;
  dotTone: 'success' | 'warning' | 'danger' | 'info';
  title: string;
  detail: string;
}

export interface AdminListingRecord {
  id: string;
  code: string;
  title: string;
  area: string;
  address: string;
  nearbyLandmark: string;
  monthlyPriceVnd: number;
  depositVnd: number;
  depositLabel: string;
  areaM2: number;
  roomType: string;
  capacityLabel: string;
  availableRoomsLabel: string;
  postedAtLabel: string;
  postedDateLabel: string;
  updatedAtLabel: string;
  status: AdminListingStatus;
  hiddenReason?: string;
  pendingReportsCount: number;
  totalReportsCount: number;
  images: AdminListingImage[];
  utilities: AdminListingUtilityFee[];
  amenities: string[];
  description: string;
  landlord: AdminListingLandlordSummary;
  reports: AdminListingReportItem[];
  history: AdminListingHistoryItem[];
}

export interface AdminListingSummaryStats {
  totalListings: number;
  activeListings: number;
  activePercent: number;
  hiddenByLandlord: number;
  hiddenByAdmin: number;
  reportedListings: number;
  pendingReportsTotal: number;
}

export interface AdminListingFilterState {
  status: AdminListingStatusFilter;
  area: string;
  landlordName: string;
  reportFilter: AdminListingReportFilter;
  search: string;
}

export interface AdminListingModerationInput {
  listingId: string;
  mode: AdminListingModerationMode;
  reason: string;
  notifyLandlord: boolean;
}

export interface AdminListingReportReviewInput {
  listingId: string;
  reportId: string;
  reviewNote: string;
}

export interface AdminListingsViewProps {
  listings: AdminListingRecord[];
  paginatedListings: AdminListingRecord[];
  stats: AdminListingSummaryStats;
  areaOptions: string[];
  landlordOptions: string[];
  filters: AdminListingFilterState;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isRefreshing: boolean;
  onChangeFilters: (patch: Partial<AdminListingFilterState>) => void;
  onResetFilters: () => void;
  onChangePage: (page: number) => void;
  onChangePageSize: (size: number) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  onSelectListing: (listingId: string) => void;
}

export interface AdminListingGalleryProps {
  images: AdminListingImage[];
  listingTitle: string;
}

export interface AdminListingDetailViewProps {
  listing: AdminListingRecord;
  isRefreshing: boolean;
  isMutating: boolean;
  onBackToList: () => void;
  onRefresh: () => void;
  onOpenModerationModal: (mode: AdminListingModerationMode) => void;
  onViewLandlordProfile: (userId: string) => void;
  onMarkReportReviewed: (reportId: string, reviewNote: string) => Promise<boolean>;
}

export interface AdminListingActionModalProps {
  isOpen: boolean;
  listing: AdminListingRecord | null;
  mode: AdminListingModerationMode;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (input: AdminListingModerationInput) => Promise<boolean>;
}
