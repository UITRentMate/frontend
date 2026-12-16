import { useCallback, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { messageKeys } from '@/api/messageKeys';
import { messagesApi } from '@/api/messagesApi';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import type {
  EnrichedMessageListResponse,
  MessageCategoryCounts,
  MessageFilterCategory,
  MessageListQueryParams,
  MessageListResponse,
} from '@/types/message.types';
import {
  MAX_MESSAGES_PAGE_SIZE,
  computeMessageCategoryCounts,
  computeTotalUnreadCount,
  normalizeCategoryCounts,
  normalizeMessageQueryParams,
  normalizeNonNegativeInt,
  shouldRetryMessagesQuery,
} from '@/utils/messageValidation';
import { tokenStorage } from '@/utils/tokenStorage';

function resolveCategoryCounts(options: {
  currentData: MessageListResponse;
  normalizedListCounts: MessageCategoryCounts | undefined;
  needsSummaryFetch: boolean;
  summaryData: MessageListResponse | undefined;
  activeCategory: MessageFilterCategory;
  isPlaceholderData: boolean;
}): { counts: Partial<MessageCategoryCounts>; ready: boolean } {
  const {
    currentData,
    normalizedListCounts,
    needsSummaryFetch,
    summaryData,
    activeCategory,
    isPlaceholderData,
  } = options;

  if (normalizedListCounts) {
    return { counts: normalizedListCounts, ready: true };
  }
  if (!needsSummaryFetch) {
    return { counts: computeMessageCategoryCounts(currentData.items), ready: true };
  }
  if (summaryData) {
    const summaryCounts = normalizeCategoryCounts(summaryData.categoryCounts);
    if (summaryCounts) {
      return { counts: summaryCounts, ready: true };
    }
    if (summaryData.total > summaryData.items.length) {
      return { counts: { ALL: summaryData.total }, ready: false };
    }
    return { counts: computeMessageCategoryCounts(summaryData.items), ready: true };
  }
  if (isPlaceholderData) {
    return { counts: {}, ready: false };
  }
  return { counts: { [activeCategory]: currentData.total }, ready: false };
}

function resolveTotalUnreadCount(options: {
  currentData: MessageListResponse;
  normalizedListUnreadCount: number | undefined;
  needsUnreadSummaryFetch: boolean;
  unreadSummaryData: MessageListResponse | undefined;
}): number {
  const {
    currentData,
    normalizedListUnreadCount,
    needsUnreadSummaryFetch,
    unreadSummaryData,
  } = options;

  if (normalizedListUnreadCount !== undefined) {
    return normalizedListUnreadCount;
  }
  if (unreadSummaryData) {
    return (
      normalizeNonNegativeInt(unreadSummaryData.totalUnreadCount) ??
      computeTotalUnreadCount(unreadSummaryData.items)
    );
  }
  if (!needsUnreadSummaryFetch) {
    return computeTotalUnreadCount(currentData.items);
  }
  return 0;
}

function buildEnrichedMessageListResponse(options: {
  currentData: MessageListResponse | undefined;
  normalizedListCounts: MessageCategoryCounts | undefined;
  normalizedListUnreadCount: number | undefined;
  needsCategorySummaryFetch: boolean;
  needsUnreadSummaryFetch: boolean;
  categorySummaryData: MessageListResponse | undefined;
  unreadSummaryData: MessageListResponse | undefined;
  activeCategory: MessageFilterCategory;
  isPlaceholderData: boolean;
}): EnrichedMessageListResponse | undefined {
  const { currentData } = options;
  if (!currentData) return undefined;

  const { counts, ready } = resolveCategoryCounts({
    currentData,
    normalizedListCounts: options.normalizedListCounts,
    needsSummaryFetch: options.needsCategorySummaryFetch,
    summaryData: options.categorySummaryData,
    activeCategory: options.activeCategory,
    isPlaceholderData: options.isPlaceholderData,
  });

  const totalUnreadCount = resolveTotalUnreadCount({
    currentData,
    normalizedListUnreadCount: options.normalizedListUnreadCount,
    needsUnreadSummaryFetch: options.needsUnreadSummaryFetch,
    unreadSummaryData: options.unreadSummaryData,
  });

  return {
    ...currentData,
    categoryCounts: counts,
    totalUnreadCount,
    categoryCountsReady: ready,
  };
}

function hasUnauthorizedError(errors: readonly (Error | null)[]): boolean {
  return errors.some(
    (err) => err !== null && (err as Partial<ApiError>).statusCode === 401
  );
}

/**
 * Fetches user-scoped paginated conversations along with category counts and unread summary fallbacks.
 */
export function useMessages(params: MessageListQueryParams) {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasSession = Boolean(isAuthenticated && user?.id);

  const normalizedParams = useMemo(
    () => normalizeMessageQueryParams(params),
    [params.page, params.limit, params.category, params.search]
  );

  const listQuery = useQuery<MessageListResponse, Error>({
    queryKey: messageKeys.list(userId, normalizedParams),
    queryFn: () => messagesApi.getMessages(normalizedParams, userId),
    enabled: hasSession,
    retry: shouldRetryMessagesQuery,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey?.[1] === userId ? previousData : undefined,
    staleTime: 30 * 1000,
  });

  const currentData = listQuery.data;
  const isFilteredByCategory = normalizedParams.category !== 'ALL';
  const hasSearch = Boolean(normalizedParams.search);
  const isIncompletePage = Boolean(currentData && currentData.total > currentData.items.length);

  const normalizedListCounts = useMemo(
    () => normalizeCategoryCounts(currentData?.categoryCounts),
    [currentData?.categoryCounts]
  );
  const normalizedListUnreadCount = useMemo(
    () => normalizeNonNegativeInt(currentData?.totalUnreadCount),
    [currentData?.totalUnreadCount]
  );

  const missingCategoryCounts = Boolean(currentData && normalizedListCounts === undefined);
  const needsCategorySummaryFetch =
    hasSession && missingCategoryCounts && (isFilteredByCategory || isIncompletePage);
  const shouldFetchSearchSummary = hasSearch && needsCategorySummaryFetch;

  const searchSummaryQuery = useQuery<MessageListResponse, Error>({
    queryKey: messageKeys.searchSummary(userId, normalizedParams.search),
    queryFn: () =>
      messagesApi.getMessages({
        page: 1,
        limit: MAX_MESSAGES_PAGE_SIZE,
        category: 'ALL',
        search: normalizedParams.search,
      }, userId),
    enabled: shouldFetchSearchSummary,
    retry: shouldRetryMessagesQuery,
    staleTime: 30 * 1000,
  });

  const missingUnreadCount = Boolean(currentData && normalizedListUnreadCount === undefined);
  const needsUnreadSummaryFetch =
    hasSession && missingUnreadCount && (isFilteredByCategory || hasSearch || isIncompletePage);
  const shouldFetchUnreadSummary =
    needsUnreadSummaryFetch || (!hasSearch && needsCategorySummaryFetch);

  const unreadSummaryQuery = useQuery<MessageListResponse, Error>({
    queryKey: messageKeys.unreadSummary(userId),
    queryFn: () =>
      messagesApi.getMessages({
        page: 1,
        limit: MAX_MESSAGES_PAGE_SIZE,
        category: 'ALL',
      }, userId),
    enabled: shouldFetchUnreadSummary,
    retry: shouldRetryMessagesQuery,
    staleTime: 30 * 1000,
  });

  const isUnauthorized = hasUnauthorizedError([
    listQuery.isError ? listQuery.error : null,
    searchSummaryQuery.isError ? searchSummaryQuery.error : null,
    unreadSummaryQuery.isError ? unreadSummaryQuery.error : null,
  ]);

  useEffect(() => {
    if (isUnauthorized && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [isUnauthorized, logout]);

  const categorySummaryData = hasSearch ? searchSummaryQuery.data : unreadSummaryQuery.data;

  const enrichedData = useMemo(
    () =>
      buildEnrichedMessageListResponse({
        currentData,
        normalizedListCounts,
        normalizedListUnreadCount,
        needsCategorySummaryFetch,
        needsUnreadSummaryFetch,
        categorySummaryData,
        unreadSummaryData: unreadSummaryQuery.data,
        activeCategory: normalizedParams.category,
        isPlaceholderData: listQuery.isPlaceholderData,
      }),
    [
      currentData,
      normalizedListCounts,
      normalizedListUnreadCount,
      needsCategorySummaryFetch,
      needsUnreadSummaryFetch,
      categorySummaryData,
      unreadSummaryQuery.data,
      normalizedParams.category,
      listQuery.isPlaceholderData,
    ]
  );

  const isFetching =
    listQuery.isFetching ||
    (shouldFetchSearchSummary && searchSummaryQuery.isFetching) ||
    (shouldFetchUnreadSummary && unreadSummaryQuery.isFetching);

  const isSummaryError = Boolean(
    (shouldFetchSearchSummary && searchSummaryQuery.isError) ||
      (shouldFetchUnreadSummary && unreadSummaryQuery.isError)
  );

  const refetchList = listQuery.refetch;
  const refetchSearchSummary = searchSummaryQuery.refetch;
  const refetchUnreadSummary = unreadSummaryQuery.refetch;

  const refetch = useCallback(async () => {
    const tasks: Array<Promise<unknown>> = [refetchList()];
    if (shouldFetchSearchSummary) tasks.push(refetchSearchSummary());
    if (shouldFetchUnreadSummary) tasks.push(refetchUnreadSummary());
    const [listResult] = await Promise.all(tasks);
    return listResult;
  }, [
    refetchList,
    refetchSearchSummary,
    refetchUnreadSummary,
    shouldFetchSearchSummary,
    shouldFetchUnreadSummary,
  ]);

  return {
    ...listQuery,
    data: enrichedData,
    isFetching,
    isSummaryError,
    refetch,
  };
}
