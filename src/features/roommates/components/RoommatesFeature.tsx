import React, { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';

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
import { NoticeBanner, RefreshWarningBanner } from './RoommatesBanners';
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
  RoommateNoticeState,
  RoommateSortOption,
  RoommatesContentProps,
  RoommatesFeatureProps,
} from '../types';

const SHOW_DEV_SCENARIO_BAR = import.meta.env.DEV && roommatesApi.isMock;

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
  const {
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
  } = state;

  const [selectedCandidate, setSelectedCandidate] = useState<RoommateCandidate | null>(null);
  const [isMyProfileOpen, setIsMyProfileOpen] = useState(false);
  const [notice, setNotice] = useState<RoommateNoticeState | null>(null);

  const query = useRoommates({
    page: currentPage,
    limit: ROOMMATES_PAGE_SIZE,
    search: debouncedSearch,
    gender: appliedFilters.gender,
    maxBudget: appliedFilters.maxBudget,
    area: appliedFilters.area,
    lifestyles: appliedFilters.lifestyles,
    sort: sortBy,
    scenario: SHOW_DEV_SCENARIO_BAR ? scenario : 'DEFAULT',
  });
  const connectionMutation = useSendRoommateConnection();

  useEffect(() => {
    const profileDefaults = query.data?.myProfile?.defaultFilters;
    if (!profileDefaults || hasInitializedProfileFilters) return;
    setDraftFilters(profileDefaults);
    setAppliedFilters(profileDefaults);
    setHasInitializedProfileFilters(true);
  }, [
    query.data?.myProfile?.defaultFilters,
    hasInitializedProfileFilters,
    setDraftFilters,
    setAppliedFilters,
    setHasInitializedProfileFilters,
  ]);

  const safeLimit =
    query.data && Number.isFinite(query.data.limit) && query.data.limit >= 1
      ? Math.floor(query.data.limit)
      : ROOMMATES_PAGE_SIZE;

  useEffect(() => {
    if (!query.data || query.isPlaceholderData) return;
    const meta = formatRoommatePaginationRange(query.data.page, safeLimit, query.data.total);
    if (query.data.total === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (query.data.total > 0 && currentPage > meta.totalPages) {
      setCurrentPage(meta.totalPages);
    }
  }, [query.data, query.isPlaceholderData, safeLimit, currentPage, setCurrentPage]);

  const handleToggleLifestyle = useCallback(
    (tag: RoommateLifestyleTag) => {
      setDraftFilters((prev) => {
        const exists = prev.lifestyles.includes(tag);
        return {
          ...prev,
          lifestyles: exists
            ? prev.lifestyles.filter((entry) => entry !== tag)
            : [...prev.lifestyles, tag],
        };
      });
    },
    [setDraftFilters]
  );

  const profileDefaults = query.data?.myProfile?.defaultFilters;
  const handleResetFilters = useCallback(() => {
    const defaults = profileDefaults ?? DEFAULT_ROOMMATE_FILTERS;
    setSearchInput('');
    setDebouncedSearch('');
    setDraftFilters(defaults);
    setAppliedFilters(defaults);
    setSortBy('MATCH_DESC');
    setCurrentPage(1);
    setScenario('DEFAULT');
  }, [
    profileDefaults,
    setSearchInput,
    setDebouncedSearch,
    setDraftFilters,
    setAppliedFilters,
    setSortBy,
    setCurrentPage,
    setScenario,
  ]);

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
        onError: (error) => {
          const serverMessage =
            error instanceof Error && error.message.trim() ? error.message.trim() : '';
          setNotice({
            tone: 'error',
            message:
              serverMessage ||
              `Không thể gửi lời mời kết nối đến ${candidate.displayName}. Vui lòng thử lại.`,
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

  const currentDefaults = query.data.myProfile.defaultFilters;
  const hasCustomDraft =
    !areRoommateFiltersEqual(draftFilters, currentDefaults) ||
    !areRoommateFiltersEqual(appliedFilters, currentDefaults) ||
    Boolean(searchInput.trim());

  const handleSaveMyProfile = (filters: RoommateFilterValues, isMatchingEnabled: boolean) => {
    const profile = roommatesApi.saveMockProfile(user.id, filters, isMatchingEnabled);
    setDraftFilters(profile.defaultFilters);
    setAppliedFilters(profile.defaultFilters);
    setCurrentPage(1);
    setScenario('DEFAULT');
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
        <CandidateProfileDialog
          key={selectedCandidate.id}
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}
      {isMyProfileOpen && (
        <MyRoommateProfileDialog
          key={`${query.data.myProfile.hasProfile}-${query.data.myProfile.isMatchingEnabled}`}
          profile={query.data.myProfile}
          onClose={() => setIsMyProfileOpen(false)}
          onSave={roommatesApi.isMock ? handleSaveMyProfile : undefined}
        />
      )}
    </>
  );
};

export default RoommatesFeature;
