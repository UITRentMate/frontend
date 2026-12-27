import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { complaintsApi } from '../api/complaintsApi';
import {
  MAX_COMPLAINTS_PAGE_SIZE,
  normalizeComplaintQueryParams,
  selectActiveHighlightComplaint,
} from '../utils/validation';
import { complaintKeys } from './complaintKeys';
import type {
  ComplaintListQueryParams,
  ComplaintListResponse,
  EnrichedComplaintListResponse,
} from '../types';

function shouldRetryComplaintsQuery(failureCount: number, error: Error): boolean {
  const statusCode = (error as Partial<ApiError>)?.statusCode;
  if (statusCode === 400 || statusCode === 401 || statusCode === 403 || statusCode === 404) {
    return false;
  }
  return failureCount < 1;
}

export function useComplaints(params: ComplaintListQueryParams) {
  const { user, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const normalizedParams = useMemo(
    () => normalizeComplaintQueryParams(params),
    [params.page, params.limit, params.status, params.search]
  );

  const listQuery = useQuery<ComplaintListResponse, Error>({
    queryKey: complaintKeys.list(userId, normalizedParams),
    queryFn: () => complaintsApi.getComplaints(normalizedParams),
    enabled: Boolean(user?.id),
    retry: shouldRetryComplaintsQuery,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey?.[1] === userId ? previousData : undefined,
    staleTime: 2 * 60 * 1000,
  });

  const currentData = listQuery.data;
  const isFilteredByStatus = normalizedParams.status !== 'ALL';
  const hasSearch = Boolean(normalizedParams.search);
  const isIncompletePage = Boolean(currentData && currentData.total > currentData.items.length);

  const missingHighlight = Boolean(
    currentData && currentData.activeHighlightComplaint === undefined
  );
  const shouldFetchHighlightSummary =
    Boolean(user?.id) &&
    missingHighlight &&
    (isFilteredByStatus || hasSearch || isIncompletePage);

  const highlightSummaryQuery = useQuery<ComplaintListResponse, Error>({
    queryKey: complaintKeys.highlightSummary(userId),
    queryFn: () =>
      complaintsApi.getComplaints({
        page: 1,
        limit: MAX_COMPLAINTS_PAGE_SIZE,
        status: 'ALL',
      }),
    enabled: shouldFetchHighlightSummary,
    retry: shouldRetryComplaintsQuery,
    staleTime: 2 * 60 * 1000,
  });

  const isUnauthorized =
    (listQuery.isError &&
      (listQuery.error as Partial<ApiError> | null)?.statusCode === 401) ||
    (highlightSummaryQuery.isError &&
      (highlightSummaryQuery.error as Partial<ApiError> | null)?.statusCode === 401);

  useEffect(() => {
    if (isUnauthorized && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [isUnauthorized, logout]);

  const enrichedData = useMemo<EnrichedComplaintListResponse | undefined>(() => {
    if (!currentData) return undefined;

    const highlightSource = highlightSummaryQuery.data ?? currentData;
    const activeHighlightComplaint =
      currentData.activeHighlightComplaint !== undefined
        ? currentData.activeHighlightComplaint
        : (highlightSource.activeHighlightComplaint ??
          selectActiveHighlightComplaint(highlightSource.items));

    return {
      ...currentData,
      activeHighlightComplaint,
    };
  }, [currentData, highlightSummaryQuery.data]);

  return {
    ...listQuery,
    data: enrichedData,
  };
}
