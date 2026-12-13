import type { IncidentListQueryParams } from '../types';

export const incidentKeys = {
  all: ['incidents'] as const,
  user: (userId: string) => [...incidentKeys.all, userId] as const,
  reportRooms: (userId: string) => [...incidentKeys.user(userId), 'report-rooms'] as const,
  detail: (userId: string, id: string) => [...incidentKeys.user(userId), 'detail', id] as const,
  lists: (userId: string) => [...incidentKeys.user(userId), 'list'] as const,
  list: (userId: string, params: IncidentListQueryParams) =>
    [...incidentKeys.lists(userId), params] as const,
  searchSummary: (userId: string, search: string) =>
    [...incidentKeys.user(userId), 'search-summary', search] as const,
  prioritySummary: (userId: string) =>
    [...incidentKeys.user(userId), 'priority-summary'] as const,
};
