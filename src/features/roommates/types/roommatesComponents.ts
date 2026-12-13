import type { ReactNode } from 'react';

import type {
  RoommateCandidate,
  RoommateDetail,
  RoommateDemoScenario,
  RoommateFilterValues,
  RoommateGender,
  RoommateLifestyleTag,
  RoommateMyProfile,
  RoommateSortOption,
  RoommateViewState,
} from './roommates.types';

export interface RoommatesFeatureProps {
  onViewCandidateProfile?: (candidate: RoommateCandidate) => void;
  onOpenMyRoommateProfile?: () => void;
}

export interface MyRoommateProfileDialogProps {
  profile: RoommateMyProfile;
  onClose: () => void;
  onSave?: (filters: RoommateFilterValues, isMatchingEnabled: boolean) => void;
}

export interface RoommateDetailFeatureProps {
  candidateId: string;
}

export interface RoommateDetailSectionsProps {
  detail: RoommateDetail;
}

export interface RoommateDetailSidebarProps extends RoommateDetailSectionsProps {
  isSendingConnection: boolean;
  isSendingGroupInvitation: boolean;
  onSendConnection: () => void;
  onInviteToGroup: () => void;
}

export interface RoommatesBreadcrumbHeaderProps {
  myProfile: RoommateMyProfile;
  scenarioBar?: ReactNode;
  onOpenMyProfile: () => void;
}

export interface RoommatesSearchBarProps {
  value: string;
  onChange: (nextValue: string) => void;
}

export interface RoommatesFilterPanelProps {
  draftFilters: RoommateFilterValues;
  hasCustomDraft: boolean;
  disabled?: boolean;
  onGenderChange: (gender: RoommateGender) => void;
  onBudgetChange: (budget: number) => void;
  onAreaChange: (area: string) => void;
  onToggleLifestyle: (tag: RoommateLifestyleTag) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
}

export interface RoommatesResultsHeaderProps {
  total: number;
  sortBy: RoommateSortOption;
  onSortChange: (sort: RoommateSortOption) => void;
}

export interface RoommateCandidateCardProps {
  candidate: RoommateCandidate;
  isSendingConnection: boolean;
  onViewProfile: (candidate: RoommateCandidate) => void;
  onSendConnection: (candidate: RoommateCandidate) => void;
}

export interface RoommatesEmptyStateProps {
  variant: Exclude<RoommateViewState, 'HAS_CANDIDATES'>;
  onOpenMyProfile: () => void;
  onResetFilters: () => void;
}

export interface RoommatesPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export interface RoommatesErrorStateProps {
  variant: 'session' | 'fetch';
  isFetching?: boolean;
  onRetry?: () => void;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export interface RoommatesRefreshBannerProps {
  isFetching: boolean;
  onRetry: () => void;
}

export interface RoommateDevScenarioBarProps {
  activeScenario: RoommateDemoScenario;
  totalCandidates: number;
  onScenarioChange: (scenario: RoommateDemoScenario) => void;
}

export interface RoommateGenderRadioGroupProps {
  value: RoommateGender;
  disabled?: boolean;
  onChange: (gender: RoommateGender) => void;
}

export interface RoommateBudgetSliderProps {
  value: number;
  disabled?: boolean;
  onChange: (budget: number) => void;
}

export interface RoommateLifestyleCheckboxesProps {
  selected: readonly RoommateLifestyleTag[];
  disabled?: boolean;
  onToggle: (tag: RoommateLifestyleTag) => void;
}

export interface RoommatesNoticeBannerProps {
  tone: 'info' | 'success' | 'error';
  message: string;
  onDismiss: () => void;
}

export type RoommateNoticeState = Omit<RoommatesNoticeBannerProps, 'onDismiss'>;

export type RoommateFilterFieldsProps = Omit<
  RoommatesFilterPanelProps,
  'hasCustomDraft' | 'onApplyFilters' | 'onResetFilters'
>;

export interface CandidateProfileDialogProps {
  candidate: RoommateCandidate;
  onClose: () => void;
}

export interface MyRoommateProfileDialogProps {
  profile: RoommateMyProfile;
  onClose: () => void;
  onSave?: (filters: RoommateFilterValues, isMatchingEnabled: boolean) => void;
}

export interface RoommatesContentProps {
  myProfile: RoommateMyProfile;
  candidates: RoommateCandidate[];
  total: number;
  page: number;
  safeLimit: number;
  viewState: RoommateViewState;
  draftFilters: RoommateFilterValues;
  hasCustomDraft: boolean;
  searchInput: string;
  sortBy: RoommateSortOption;
  isFetching: boolean;
  isError: boolean;
  sendingCandidateId: string | null;
  notice: RoommateNoticeState | null;
  scenarioBar?: ReactNode;
  onOpenMyProfile: () => void;
  onSearchChange: (value: string) => void;
  onGenderChange: (gender: RoommateGender) => void;
  onBudgetChange: (budget: number) => void;
  onAreaChange: (area: string) => void;
  onToggleLifestyle: (tag: RoommateLifestyleTag) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  onSortChange: (sort: RoommateSortOption) => void;
  onPageChange: (nextPage: number) => void;
  onViewProfile: (candidate: RoommateCandidate) => void;
  onSendConnection: (candidate: RoommateCandidate) => void;
  onRetry: () => void;
  onDismissNotice: () => void;
}
