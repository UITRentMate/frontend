import { useQuery } from '@tanstack/react-query';

import { landlordPropertiesApi } from '@/features/landlord-properties/api/landlordPropertiesApi';
import type { PublicPropertyDetailResponse } from '@/features/landlord-properties/types';
import { publicRoomDiscoveryApi } from '@/features/room-discovery/api/roomDiscoveryApi';
import type { RoomCardDTO, RoomSearchParams } from '@/features/room-discovery/types';
import type { ApiError } from '@/types/api.types';
import type { Building, Room, RoomFilters } from '@/types/room';
import { isValidUuidV4 } from '@/utils/contractValidators';

import {
  buildDistrictCounts,
  groupBuildingsFromRoomCards,
  mapPublicRoomDetailDtoToRoom,
  mapRoomCardDtoToRoom,
} from '../utils/discoveryMappers';
import { DEFAULT_DISCOVERY_PAGE_SIZE } from '../filters';
import type { DistrictCountItem } from '../types';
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

function buildSearchParamsFromFilters(
  filters: RoomFilters,
  page = 1,
  pageSize = DEFAULT_DISCOVERY_PAGE_SIZE,
): RoomSearchParams {
  const keyword = filters.keyword.trim();
  const district = filters.district.trim();
  const amenityCandidates = [
    ...(filters.amenities ?? []),
    ...(filters.amenity ? [filters.amenity] : []),
  ]
    .map((id) => id.trim())
    .filter((id) => isValidUuidV4(id));
  const uniqueAmenities = Array.from(new Set(amenityCandidates));

  const hasValidBbox =
    filters.minLat !== undefined &&
    filters.maxLat !== undefined &&
    filters.minLng !== undefined &&
    filters.maxLng !== undefined &&
    filters.minLat <= filters.maxLat &&
    filters.minLng <= filters.maxLng;

  return {
    ...(keyword ? { keyword } : {}),
    ...(district ? { district } : {}),
    ...(filters.minPrice && filters.minPrice > 0 ? { minPrice: filters.minPrice } : {}),
    ...(filters.maxPrice > 0 ? { maxPrice: filters.maxPrice } : {}),
    ...(filters.minArea && filters.minArea > 0 ? { minArea: filters.minArea } : {}),
    ...(filters.capacity && filters.capacity > 0 ? { capacity: filters.capacity } : {}),
    ...(hasValidBbox
      ? {
          minLat: filters.minLat,
          maxLat: filters.maxLat,
          minLng: filters.minLng,
          maxLng: filters.maxLng,
        }
      : {}),
    ...(uniqueAmenities.length > 0 ? { amenities: uniqueAmenities } : {}),
    sortBy: 'newest',
    page: Math.max(1, page),
    pageSize,
  };
}

export interface AvailableRoomsResult {
  rooms: Room[];
  cards: RoomCardDTO[];
  buildings: Building[];
  totalItems: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

export interface DiscoveryCatalogSummary {
  buildings: Building[];
  districtCounts: DistrictCountItem[];
  totalRooms: number;
}

export function useFeaturedRoomsQuery() {
  return useQuery<Room[], ApiError | Error>({
    queryKey: roomDiscoveryKeys.featured(),
    queryFn: async ({ signal }) => {
      const response = await publicRoomDiscoveryApi.searchRooms(
        { sortBy: 'newest', page: 1, pageSize: 6 },
        signal,
      );
      return response.items.map((item) => mapRoomCardDtoToRoom(item, 'landing'));
    },
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useAvailableRoomsQuery(filters: RoomFilters, page = 1) {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  return useQuery<AvailableRoomsResult, ApiError | Error>({
    queryKey: roomDiscoveryKeys.available(filters, safePage),
    queryFn: async ({ signal }) => {
      const response = await publicRoomDiscoveryApi.searchRooms(
        buildSearchParamsFromFilters(filters, safePage, DEFAULT_DISCOVERY_PAGE_SIZE),
        signal,
      );
      return {
        rooms: response.items.map((item) => mapRoomCardDtoToRoom(item, 'home')),
        cards: response.items,
        buildings: groupBuildingsFromRoomCards(response.items),
        totalItems: response.totalItems,
        totalPages: response.totalPages,
        page: response.page,
        pageSize: response.pageSize,
      };
    },
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useMapRoomsQuery(filters: RoomFilters, enabled: boolean) {
  return useQuery<RoomCardDTO[], ApiError | Error>({
    queryKey: roomDiscoveryKeys.map(filters),
    queryFn: async ({ signal }) => {
      const firstPage = await publicRoomDiscoveryApi.searchRooms(
        buildSearchParamsFromFilters(filters, 1, 50),
        signal,
      );
      const collected = [...firstPage.items];
      const pagesToFetch = Math.min(firstPage.totalPages, 4);
      if (pagesToFetch > 1) {
        const rest = await Promise.all(
          Array.from({ length: pagesToFetch - 1 }, (_, index) =>
            publicRoomDiscoveryApi.searchRooms(
              buildSearchParamsFromFilters(filters, index + 2, 50),
              signal,
            ),
          ),
        );
        for (const pageResult of rest) {
          collected.push(...pageResult.items);
        }
      }
      return collected;
    },
    enabled,
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}

export function useRoomDetailQuery(id: string) {
  return useQuery<Room | null, ApiError | Error>({
    queryKey: roomDiscoveryKeys.detail(id),
    queryFn: async ({ signal }) => {
      const trimmed = id.trim();
      if (!isValidUuidV4(trimmed)) {
        return null;
      }
      try {
        const dto = await publicRoomDiscoveryApi.getPublicRoomDetail(trimmed, signal);
        return mapPublicRoomDetailDtoToRoom(dto);
      } catch (error) {
        const statusCode =
          typeof error === 'object' && error !== null && 'statusCode' in error
            ? (error as { statusCode?: unknown }).statusCode
            : undefined;
        if (statusCode === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: Boolean(id.trim()),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

const MAX_CATALOG_PAGES = 10;

export function useBuildingsQuery() {
  return useQuery<DiscoveryCatalogSummary, ApiError | Error>({
    queryKey: roomDiscoveryKeys.buildings(),
    queryFn: async ({ signal }) => {
      const firstPage = await publicRoomDiscoveryApi.searchRooms(
        { sortBy: 'newest', page: 1, pageSize: 50 },
        signal,
      );
      const collected = [...firstPage.items];
      const pagesToFetch = Math.min(firstPage.totalPages, MAX_CATALOG_PAGES);
      if (pagesToFetch > 1) {
        const rest = await Promise.all(
          Array.from({ length: pagesToFetch - 1 }, (_, index) =>
            publicRoomDiscoveryApi.searchRooms(
              { sortBy: 'newest', page: index + 2, pageSize: 50 },
              signal,
            ),
          ),
        );
        for (const pageResult of rest) {
          collected.push(...pageResult.items);
        }
      }
      return {
        buildings: groupBuildingsFromRoomCards(collected),
        districtCounts: buildDistrictCounts(collected),
        totalRooms: firstPage.totalItems,
      };
    },
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function usePublicPropertyDetailQuery(propertyId: string | null) {
  return useQuery<PublicPropertyDetailResponse, ApiError | Error>({
    queryKey: roomDiscoveryKeys.publicProperty(propertyId ?? ''),
    queryFn: ({ signal }) =>
      landlordPropertiesApi.getPublicDetail(propertyId as string, signal),
    enabled: Boolean(propertyId),
    retry: shouldRetryDiscoveryQuery,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}
