import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/types/api.types';
import type { Building, Room, RoomFilters } from '@/types/room';

import { roomsApi } from '../api/roomsApi';
import { roomDiscoveryKeys } from './roomDiscoveryKeys';

function shouldRetryDiscoveryQuery(failureCount: number, error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
      return false;
    }
  }
  return failureCount < 1;
}

export function useFeaturedRoomsQuery() {
  return useQuery<Room[], ApiError | Error>({
    queryKey: roomDiscoveryKeys.featured(),
    queryFn: ({ signal }) => roomsApi.getFeaturedRooms(signal),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useAvailableRoomsQuery(filters: RoomFilters) {
  return useQuery<Room[], ApiError | Error>({
    queryKey: roomDiscoveryKeys.available(filters),
    queryFn: ({ signal }) => roomsApi.getAvailableRooms(filters, signal),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useRoomDetailQuery(id: string) {
  return useQuery<Room | null, ApiError | Error>({
    queryKey: roomDiscoveryKeys.detail(id),
    queryFn: ({ signal }) => roomsApi.getRoomById(id, signal),
    enabled: Boolean(id),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useBuildingsQuery() {
  return useQuery<Building[], ApiError | Error>({
    queryKey: roomDiscoveryKeys.buildings(),
    queryFn: ({ signal }) => roomsApi.getBuildings(signal),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}
