import React, { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';

import Button from '@/components/ui/Button';

import { roommatesApi } from '../api/roommatesApi';
import { DEFAULT_ROOMMATE_FILTERS, ROOMMATES_PAGE_SIZE } from '../constants';
import { useRoommates, useSendRoommateConnection } from '../hooks';
import { roommateKeys } from '../hooks/roommateKeys';
import {
  areRoommateFiltersEqual,
  formatRoommatePaginationRange,
  normalizeRoommateSearch,
  resolveRoommateViewState,
} from '../utils/validation';
import { RoommateCandidateCard } from './RoommateCandidateCard';
import { CandidateProfileDialog, MyRoommateProfileDialog } from './RoommateProfileDialogs';
import { RoommatesBreadcrumbHeader } from './RoommatesBreadcrumbHeader';
import { RoommatesDevScenarioBar } from './RoommatesDevScenarioBar';
import { RoommatesEmptyState } from './RoommatesEmptyState';
import { RoommatesErrorState } from './RoommatesErrorState';
import { RoommatesFilterPanel } from './RoommatesFilterPanel';
import { RoommatesPagination } from './RoommatesPagination';
import { RoommatesResultsHeader } from './RoommatesResultsHeader';
import { RoommatesSearchBar } from './RoommatesSearchBar';
import { RoommatesSkeleton } from './RoommatesSkeleton';
import type {
  RoommateCandidate,
  RoommateDemoScenario,
  RoommateFilterValues,
  RoommateGender,
  RoommateLifestyleTag,
  RoommateSortOption,
  RoommatesContentProps,
  RoommatesFeatureProps,
  RoommatesNoticeBannerProps,
  RoommatesRefreshBannerProps,
} from '../types';

const SHOW_DEV_SCENARIO_BAR = import.meta.env.DEV && roommatesApi.isMock;

const RefreshWarningBanner: React.FC<RoommatesRefreshBannerProps> = ({
  isFetching,
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
  >
    <span>
      Chưa thể làm mới danh sách ứng viên mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
    </span>
    <Button
      type="button"
      variant="outline"
      size="sm"
      isLoading={isFetching}
      disabled={isFetching}
      onClick={onRetry}
    >
      Thử cập nhật lại
    </Button>
  </div>
);

const NoticeBanner: React.FC<RoommatesNoticeBannerProps> = ({
  tone,
  message,
  onDismiss,
}) => {
  const toneClasses =
    tone === 'success'
      ? 'bg-success-soft border-success-border text-secondary-700'
      : tone === 'error'
        ? 'bg-danger-soft border-danger/30 text-danger'
        : 'bg-settled-soft border-settled-border text-brand-700';
  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`p-3.5 border rounded-md text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${toneClasses}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="hover:opacity-80 p-1 rounded-xs shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};

const RoommatesContent: React.FC<RoommatesContentProps> = (props) => {
  const filtersDisabled =
    props.viewState === 'NO_PROFILE' || props.viewState === 'MATCHING_DISABLED';

  return (
    <div className="w-full flex flex-col gap-5">
      <RoommatesBreadcrumbHeader
        myProfile={props.myProfile}
        scenarioBar={props.scenarioBar}
        onOpenMyProfile={props.onOpenMyProfile}
      />

      {props.isError && (
        <RefreshWarningBanner isFetching={props.isFetching} onRetry={props.onRetry} />
      )}

      {props.notice && (
        <NoticeBanner
          tone={props.notice.tone}
          message={props.notice.message}
          onDismiss={props.onDismissNotice}
        />
      )}

      <RoommatesSearchBar value={props.searchInput} onChange={props.onSearchChange} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3">
          <RoommatesFilterPanel
            draftFilters={props.draftFilters}
            hasCustomDraft={props.hasCustomDraft}
            disabled={filtersDisabled}
            onGenderChange={props.onGenderChange}
            onBudgetChange={props.onBudgetChange}
            onAreaChange={props.onAreaChange}
            onToggleLifestyle={props.onToggleLifestyle}
            onApplyFilters={props.onApplyFilters}
            onResetFilters={props.onResetFilters}
          />
        </div>

        <div className="lg:col-span-9 flex flex-col gap-4 min-w-0">
          <RoommatesResultsHeader
            total={props.total}
            sortBy={props.sortBy}
            onSortChange={props.onSortChange}
          />

          {props.viewState === 'HAS_CANDIDATES' ? (
            <section
              aria-label="Danh sách ứng viên tìm bạn ở ghép"
              aria-busy={props.isFetching}
              className={`flex flex-col gap-3.5 transition-opacity ${
                props.isFetching ? 'opacity-60' : ''
              }`}
            >
              {props.candidates.map((candidate) => (
                <RoommateCandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  isSendingConnection={props.sendingCandidateId === candidate.id}
                  onViewProfile={props.onViewProfile}
                  onSendConnection={props.onSendConnection}
                />
              ))}
            </section>
          ) : (
            <RoommatesEmptyState
              variant={props.viewState}
              onOpenMyProfile={props.onOpenMyProfile}
              onResetFilters={props.onResetFilters}
            />
          )}

          {props.total > props.safeLimit && (
            <RoommatesPagination
              page={props.page}
              limit={props.safeLimit}
              total={props.total}
              onPageChange={props.onPageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
};

function useRoommatesState() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [draftFilters, setDraftFilters] = useState<RoommateFilterValues>(
    DEFAULT_ROOMMATE_FILTERS
  );
  const [appliedFilters, setAppliedFilters] = useState<RoommateFilterValues>(
    DEFAULT_ROOMMATE_FILTERS
  );
  const [sortBy, setSortBy] = useState<RoommateSortOption>('MATCH_DESC');
  const [currentPage, setCurrentPage] = useState(1);
  const [scenario, setScenario] = useState<RoommateDemoScenario>('DEFAULT');
  const [hasInitializedProfileFilters, setHasInitializedProfileFilters] = useState(false);

  useEffect(() => {
    const next = normalizeRoommateSearch(searchInput);
    if (next === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(next);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  return {
    searchInput,
    setSearchInput,
    debouncedSearch,
    setDebouncedSearch,
    draftFilters,
    setDraftFilters,
    appliedFilters,
    setAppliedFilters,
    sortBy,
    setSortBy,
    currentPage,
    setCurrentPage,
    scenario,
    setScenario,
    hasInitializedProfileFilters,
    setHasInitializedProfileFilters,
  };
}

/**
 * Customer roommate finder container managing draft vs applied filters, search, sorting, and connections.
 */
export const RoommatesFeature: React.FC<RoommatesFeatureProps> = ({
  onViewCandidateProfile,
  onOpenMyRoommateProfile,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const state = useRoommatesState();
  const [selectedCandidate, setSelectedCandidate] = useState<RoommateCandidate | null>(null);
  const [isMyProfileOpen, setIsMyProfileOpen] = useState(false);
  const [notice, setNotice] = useState<{
    tone: 'info' | 'success' | 'error';
    message: string;
  } | null>(null);

  const query = useRoommates({
    page: state.currentPage,
    limit: ROOMMATES_PAGE_SIZE,
    search: state.debouncedSearch,
    gender: state.appliedFilters.gender,
    maxBudget: state.appliedFilters.maxBudget,
    area: state.appliedFilters.area,
    lifestyles: state.appliedFilters.lifestyles,
    sort: state.sortBy,
    scenario: SHOW_DEV_SCENARIO_BAR ? state.scenario : 'DEFAULT',
  });
  const connectionMutation = useSendRoommateConnection();

  useEffect(() => {
    if (!query.data?.myProfile?.defaultFilters || state.hasInitializedProfileFilters) return;
    const profileDefaults = query.data.myProfile.defaultFilters;
    state.setDraftFilters(profileDefaults);
    state.setAppliedFilters(profileDefaults);
    state.setHasInitializedProfileFilters(true);
  }, [query.data, state]);

  const safeLimit =
    query.data && Number.isFinite(query.data.limit) && query.data.limit >= 1
      ? Math.floor(query.data.limit)
      : ROOMMATES_PAGE_SIZE;

  useEffect(() => {
    if (!query.data || query.isPlaceholderData) return;
    const meta = formatRoommatePaginationRange(query.data.page, safeLimit, query.data.total);
    if (query.data.total === 0 && state.currentPage !== 1) {
      state.setCurrentPage(1);
    } else if (query.data.total > 0 && state.currentPage > meta.totalPages) {
      state.setCurrentPage(meta.totalPages);
    }
  }, [query.data, query.isPlaceholderData, safeLimit, state]);

  const handleToggleLifestyle = useCallback(
    (tag: RoommateLifestyleTag) => {
      state.setDraftFilters((prev) => {
        const exists = prev.lifestyles.includes(tag);
        return {
          ...prev,
          lifestyles: exists
            ? prev.lifestyles.filter((entry) => entry !== tag)
            : [...prev.lifestyles, tag],
        };
      });
    },
    [state]
  );

  const handleResetFilters = useCallback(() => {
    const defaults = query.data?.myProfile?.defaultFilters ?? DEFAULT_ROOMMATE_FILTERS;
    state.setSearchInput('');
    state.setDebouncedSearch('');
    state.setDraftFilters(defaults);
    state.setAppliedFilters(defaults);
    state.setSortBy('MATCH_DESC');
    state.setCurrentPage(1);
    state.setScenario('DEFAULT');
  }, [query.data, state]);

  const handleOpenMyProfile = useCallback(() => {
    if (onOpenMyRoommateProfile) {
      onOpenMyRoommateProfile();
      return;
    }
    setIsMyProfileOpen(true);
  }, [onOpenMyRoommateProfile]);

  const handleViewProfile = useCallback(
    (candidate: RoommateCandidate) => {
      if (onViewCandidateProfile) {
        onViewCandidateProfile(candidate);
        return;
      }
      setSelectedCandidate(candidate);
    },
    [onViewCandidateProfile]
  );

  const handleSendConnection = useCallback(
    (candidate: RoommateCandidate) => {
      setNotice(null);
      connectionMutation.mutate(candidate.id, {
        onSuccess: () => {
          setNotice({
            tone: 'success',
            message: `Đã gửi lời mời kết nối đến ${candidate.displayName} thành công.`,
          });
        },
        onError: () => {
          setNotice({
            tone: 'error',
            message: `Không thể gửi lời mời kết nối đến ${candidate.displayName}. Vui lòng thử lại.`,
          });
        },
      });
    },
    [connectionMutation]
  );

  const errorStatusCode = query.isError
    ? (query.error as Partial<ApiError> | null)?.statusCode
    : undefined;

  if (isAuthLoading || (query.isLoading && !query.data)) {
    return <RoommatesSkeleton />;
  }

  if (!isAuthenticated || !user?.id || errorStatusCode === 401) {
    return (
      <RoommatesErrorState
        variant="session"
        onNavigateLogin={() => navigate(ROUTES.LOGIN)}
        onNavigateHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  if (!query.data || (query.isError && query.isPlaceholderData)) {
    return (
      <RoommatesErrorState
        variant="fetch"
        isFetching={query.isFetching}
        onRetry={() => void query.refetch()}
        onNavigateLogin={() => navigate(ROUTES.LOGIN)}
        onNavigateHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  const profileDefaults = query.data.myProfile.defaultFilters;
  const hasCustomDraft =
    !areRoommateFiltersEqual(state.draftFilters, profileDefaults) ||
    !areRoommateFiltersEqual(state.appliedFilters, profileDefaults) ||
    Boolean(state.searchInput.trim());

  const handleSaveMyProfile = (filters: RoommateFilterValues, isMatchingEnabled: boolean) => {
    const profile = roommatesApi.saveMockProfile(user.id, filters, isMatchingEnabled);
    state.setDraftFilters(profile.defaultFilters);
    state.setAppliedFilters(profile.defaultFilters);
    state.setCurrentPage(1);
    state.setScenario('DEFAULT');
    setIsMyProfileOpen(false);
    setNotice({ tone: 'success', message: 'Đã lưu hồ sơ ghép trọ.' });
    void queryClient.invalidateQueries({ queryKey: roommateKeys.lists(user.id) });
  };

  return (
    <>
      <RoommatesContent
        myProfile={query.data.myProfile}
        candidates={query.data.items}
        total={query.data.total}
        page={query.data.page}
        safeLimit={safeLimit}
        viewState={resolveRoommateViewState(query.data)}
        draftFilters={state.draftFilters}
        hasCustomDraft={hasCustomDraft}
        searchInput={state.searchInput}
        sortBy={state.sortBy}
        isFetching={query.isFetching}
        isError={query.isError}
        sendingCandidateId={
          connectionMutation.isPending ? (connectionMutation.variables ?? null) : null
        }
        notice={notice}
        scenarioBar={
          SHOW_DEV_SCENARIO_BAR ? (
            <RoommatesDevScenarioBar
              activeScenario={state.scenario}
              totalCandidates={query.data.total}
              onScenarioChange={(nextScenario) => {
                state.setScenario(nextScenario);
                state.setCurrentPage(1);
              }}
            />
          ) : null
        }
        onOpenMyProfile={handleOpenMyProfile}
        onSearchChange={state.setSearchInput}
        onGenderChange={(gender: RoommateGender) =>
          state.setDraftFilters((prev) => ({ ...prev, gender }))
        }
        onBudgetChange={(maxBudget: number) =>
          state.setDraftFilters((prev) => ({ ...prev, maxBudget }))
        }
        onAreaChange={(area: string) =>
          state.setDraftFilters((prev) => ({ ...prev, area }))
        }
        onToggleLifestyle={handleToggleLifestyle}
        onApplyFilters={() => {
          state.setAppliedFilters(state.draftFilters);
          state.setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        onSortChange={(nextSort) => {
          state.setSortBy(nextSort);
          state.setCurrentPage(1);
        }}
        onPageChange={(nextPage) => {
          const meta = formatRoommatePaginationRange(
            query.data.page,
            safeLimit,
            query.data.total
          );
          if (nextPage < 1 || nextPage > meta.totalPages || nextPage === state.currentPage) return;
          state.setCurrentPage(nextPage);
        }}
        onViewProfile={handleViewProfile}
        onSendConnection={handleSendConnection}
        onRetry={() => void query.refetch()}
        onDismissNotice={() => setNotice(null)}
      />
      {selectedCandidate && (
        <CandidateProfileDialog candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
      )}
      {isMyProfileOpen && (
        <MyRoommateProfileDialog
          profile={query.data.myProfile}
          onClose={() => setIsMyProfileOpen(false)}
          onSave={roommatesApi.isMock ? handleSaveMyProfile : undefined}
        />
      )}
    </>
  );
};

export default RoommatesFeature;
