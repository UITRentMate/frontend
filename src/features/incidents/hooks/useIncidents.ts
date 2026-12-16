import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { incidentsApi } from '../api/incidentsApi';
import {
  MAX_INCIDENTS_PAGE_SIZE,
  computeIncidentStatusCounts,
  normalizeIncidentQueryParams,
  selectPriorityPendingInspectionIncident,
} from '../utils/validation';
import { incidentKeys } from './incidentKeys';
import type {
  EnrichedIncidentListResponse,
  IncidentListQueryParams,
  IncidentListResponse,
} from '../types';

export function useIncidents(params: IncidentListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id || 'anonymous';
  const normalizedParams = useMemo(
    () => normalizeIncidentQueryParams(params),
    [params.page, params.limit, params.status, params.search]
  );

  const listQuery = useQuery<IncidentListResponse, Error>({
    queryKey: incidentKeys.list(userId, normalizedParams),
    queryFn: () => incidentsApi.getIncidents(normalizedParams),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });

  const currentData = listQuery.data;
  const isFilteredByStatus = normalizedParams.status !== 'ALL';
  const hasSearch = Boolean(normalizedParams.search);
  const isIncompletePage = Boolean(currentData && currentData.total > currentData.items.length);

  const missingServerCounts = Boolean(currentData && !currentData.statusCounts);
  const shouldFetchSearchSummary =
    Boolean(user?.id) &&
    missingServerCounts &&
    (isFilteredByStatus || isIncompletePage);

  const searchSummaryQuery = useQuery<IncidentListResponse, Error>({
    queryKey: incidentKeys.searchSummary(userId, normalizedParams.search),
    queryFn: () =>
      incidentsApi.getIncidents({
        page: 1,
        limit: MAX_INCIDENTS_PAGE_SIZE,
        status: 'ALL',
        search: normalizedParams.search,
      }),
    enabled: shouldFetchSearchSummary,
    staleTime: 2 * 60 * 1000,
  });

  const missingPriorityPending = Boolean(
    currentData && currentData.priorityPendingInspection === undefined
  );
  const shouldFetchPrioritySummary =
    Boolean(user?.id) &&
    missingPriorityPending &&
    (isFilteredByStatus || hasSearch || isIncompletePage);

  const prioritySummaryQuery = useQuery<IncidentListResponse, Error>({
    queryKey: incidentKeys.prioritySummary(userId),
    queryFn: () =>
      incidentsApi.getIncidents({
        page: 1,
        limit: MAX_INCIDENTS_PAGE_SIZE,
        status: 'ALL',
      }),
    enabled: shouldFetchPrioritySummary,
    staleTime: 2 * 60 * 1000,
  });

  const enrichedData = useMemo<EnrichedIncidentListResponse | undefined>(() => {
    if (!currentData) return undefined;

    const searchSource = searchSummaryQuery.data ?? currentData;
    const statusCounts =
      currentData.statusCounts ??
      searchSource.statusCounts ??
      computeIncidentStatusCounts(searchSource.items);

    const prioritySource = prioritySummaryQuery.data ?? currentData;
    const priorityPendingInspection =
      currentData.priorityPendingInspection !== undefined
        ? currentData.priorityPendingInspection
        : (prioritySource.priorityPendingInspection ??
          selectPriorityPendingInspectionIncident(prioritySource.items));

    return {
      ...currentData,
      statusCounts,
      priorityPendingInspection,
    };
  }, [currentData, searchSummaryQuery.data, prioritySummaryQuery.data]);

  return {
    ...listQuery,
    data: enrichedData,
  };
}
