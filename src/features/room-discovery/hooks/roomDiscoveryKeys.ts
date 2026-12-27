import type { RoomSearchParams } from '../types';

export const publicRoomDiscoveryKeys = {
  all: ['public-room-discovery'] as const,
  searches: () => [...publicRoomDiscoveryKeys.all, 'search'] as const,
  search: (params?: RoomSearchParams) =>
    [...publicRoomDiscoveryKeys.searches(), params ?? {}] as const,
  details: () => [...publicRoomDiscoveryKeys.all, 'detail'] as const,
  detail: (roomId: string) =>
    [...publicRoomDiscoveryKeys.details(), roomId] as const,
};
