import type { RoomFilters } from '@/types/room';

export const roomDiscoveryKeys = {
  all: ['discovery-rooms'] as const,
  featured: () => [...roomDiscoveryKeys.all, 'featured'] as const,
  available: (filters: RoomFilters, page = 1) =>
    [...roomDiscoveryKeys.all, 'available', filters, page] as const,
  map: (filters: RoomFilters) =>
    [...roomDiscoveryKeys.all, 'map', filters] as const,
  detail: (id: string) => [...roomDiscoveryKeys.all, 'detail', id] as const,
  buildings: () => [...roomDiscoveryKeys.all, 'buildings'] as const,
  publicProperty: (propertyId: string) =>
    [...roomDiscoveryKeys.all, 'public-property', propertyId] as const,
};
