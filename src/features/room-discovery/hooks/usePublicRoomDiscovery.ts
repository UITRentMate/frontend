import { useQuery } from '@tanstack/react-query';

import { publicRoomDiscoveryApi } from '../api/roomDiscoveryApi';
import type { RoomSearchParams } from '../types';
import { isValidUuidV4 } from '../utils/searchQuery';
import { publicRoomDiscoveryKeys } from './roomDiscoveryKeys';

export function usePublicRoomSearch(params?: RoomSearchParams, enabled = true) {
  return useQuery({
    queryKey: publicRoomDiscoveryKeys.search(params),
    queryFn: ({ signal }) => publicRoomDiscoveryApi.searchRooms(params, signal),
    enabled,
    staleTime: 60_000,
  });
}

export function usePublicRoomDetail(roomId: string) {
  const trimmed = roomId.trim();

  return useQuery({
    queryKey: publicRoomDiscoveryKeys.detail(trimmed),
    queryFn: ({ signal }) =>
      publicRoomDiscoveryApi.getPublicRoomDetail(trimmed, signal),
    enabled: Boolean(trimmed) && isValidUuidV4(trimmed),
    staleTime: 60_000,
  });
}
