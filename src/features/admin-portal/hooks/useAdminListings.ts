import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiResponse } from '@/types';

import { adminPortalApi } from '../api/adminPortalApi';
import { ADMIN_LISTING_DEFAULT_PAGE_SIZE } from '../constants';
import type {
  AdminListingFilterState,
  AdminListingModerationInput,
  AdminListingRecord,
  AdminListingReportReviewInput,
} from '../types';
import { shouldRetryAdminQuery } from '../utils/helpers';
import {
  filterAdminListings,
  getListingFilterOptions,
  getListingSummaryStats,
  paginateAdminListings,
} from '../utils/listingHelpers';
import { adminPortalKeys } from './adminPortalKeys';

const DEFAULT_FILTERS: AdminListingFilterState = {
  status: 'all',
  area: 'all',
  landlordName: 'all',
  reportFilter: 'all',
  search: '',
};

function extractListingErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) {
      return msg;
    }
  }
  return 'Không thể thực hiện thao tác kiểm duyệt tin đăng. Vui lòng thử lại.';
}

export function useAdminListingsList() {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.listings(adminId),
    queryFn: ({ signal }) => adminPortalApi.getListings(signal),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  const [filters, setFilters] = useState<AdminListingFilterState>(DEFAULT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(ADMIN_LISTING_DEFAULT_PAGE_SIZE);

  const listings = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const stats = useMemo(() => getListingSummaryStats(listings), [listings]);
  const filterOptions = useMemo(() => getListingFilterOptions(listings), [listings]);

  const filteredListings = useMemo(
    () => filterAdminListings(listings, filters),
    [listings, filters],
  );

  const pagination = useMemo(
    () => paginateAdminListings(filteredListings, currentPage, pageSize),
    [filteredListings, currentPage, pageSize],
  );

  const updateFilters = (patch: Partial<AdminListingFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    ...query,
    listings,
    filteredListings,
    paginatedListings: pagination.items,
    stats,
    areaOptions: filterOptions.areas,
    landlordOptions: filterOptions.landlords,
    filters,
    currentPage: pagination.safePage,
    totalPages: pagination.totalPages,
    pageSize,
    updateFilters,
    resetFilters,
    setCurrentPage,
    setPageSize: handlePageSizeChange,
  };
}

export function useAdminListingDetail(listingId: string) {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.listingDetail(adminId, listingId),
    queryFn: ({ signal }) => adminPortalApi.getListingDetail(listingId, signal),
    enabled: Boolean(listingId),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  return {
    ...query,
    listing: query.data?.data ?? null,
  };
}

export function useAdminListingMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const syncListingCache = (
    listingId: string,
    res: ApiResponse<AdminListingRecord>,
    fallbackMessage: string,
  ) => {
    const updated = res.data;
    queryClient.setQueryData(adminPortalKeys.listingDetail(adminId, listingId), res);
    queryClient.setQueryData(adminPortalKeys.listings(adminId), (prev: unknown) => {
      if (typeof prev !== 'object' || prev === null || !('data' in prev)) {
        return prev;
      }
      const envelope = prev as { data: AdminListingRecord[] };
      if (!Array.isArray(envelope.data)) {
        return prev;
      }
      return {
        ...envelope,
        data: envelope.data.map((item) => (item.id === updated.id ? updated : item)),
      };
    });
    void queryClient.invalidateQueries({ queryKey: adminPortalKeys.listings(adminId) });
    setFeedbackError(null);
    setFeedbackSuccess(res.message || fallbackMessage);
  };

  const moderateMutation = useMutation({
    mutationFn: (input: AdminListingModerationInput) =>
      adminPortalApi.moderateListing(input),
    onSuccess: (res, vars) =>
      syncListingCache(
        vars.listingId,
        res,
        vars.mode === 'restore'
          ? 'Đã khôi phục hiển thị tin đăng.'
          : 'Đã cưỡng chế ẩn tin đăng.',
      ),
    onError: (error: unknown) => {
      setFeedbackSuccess(null);
      setFeedbackError(extractListingErrorMessage(error));
    },
  });

  const reviewReportMutation = useMutation({
    mutationFn: (input: AdminListingReportReviewInput) =>
      adminPortalApi.reviewListingReport(input),
    onSuccess: (res, vars) =>
      syncListingCache(
        vars.listingId,
        res,
        'Đã đánh dấu rà soát báo cáo vi phạm.',
      ),
    onError: (error: unknown) => {
      setFeedbackSuccess(null);
      setFeedbackError(extractListingErrorMessage(error));
    },
  });

  const clearFeedback = () => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
  };

  return {
    moderateListing: moderateMutation.mutateAsync,
    reviewReport: reviewReportMutation.mutateAsync,
    isMutating: moderateMutation.isPending || reviewReportMutation.isPending,
    feedbackError,
    feedbackSuccess,
    clearFeedback,
  };
}
