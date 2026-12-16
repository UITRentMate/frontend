import { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { ENDPOINTS } from '@/api/endpoints';
import {
  MockHttpError,
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { Building, Room, RoomFilters } from '@/types/room';

import { mockBuildings } from '../data/mockBuildings';
import { mockRooms } from '../data/mockRooms';
import { EMPTY_FILTERS, matchesFilters } from '../filters';

function assertNotAborted(config: InternalAxiosRequestConfig): void {
  if (config.signal?.aborted) {
    throw new AxiosError('Request canceled', AxiosError.ERR_CANCELED, config);
  }
}

function parseFilters(params: unknown): RoomFilters {
  if (typeof params !== 'object' || params === null || Array.isArray(params)) {
    return EMPTY_FILTERS;
  }
  const raw = params as Record<string, unknown>;
  return {
    keyword: typeof raw.keyword === 'string' ? raw.keyword : '',
    district: typeof raw.district === 'string' ? raw.district : '',
    maxPrice:
      typeof raw.maxPrice === 'number' && Number.isFinite(raw.maxPrice)
        ? raw.maxPrice
        : Number(raw.maxPrice) || 0,
    amenity: typeof raw.amenity === 'string' ? raw.amenity : '',
  };
}

const delay = (ms = 180): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const roomsDiscoveryMockHandler: MockRouteHandler = async ({
  method,
  path,
  config,
}) => {
  const detailMatch = /^\/discovery\/rooms\/([^/]+)$/.exec(path);
  const isFeatured = method === 'get' && path === ENDPOINTS.DISCOVERY.FEATURED_ROOMS;
  const isAvailable = method === 'get' && path === ENDPOINTS.DISCOVERY.AVAILABLE_ROOMS;
  const isDetail = method === 'get' && Boolean(detailMatch);
  const isBuildings = method === 'get' && path === ENDPOINTS.DISCOVERY.BUILDINGS;

  if (!isFeatured && !isAvailable && !isDetail && !isBuildings) {
    return null;
  }

  assertNotAborted(config);
  await delay();
  assertNotAborted(config);

  let data: Room[] | Room | Building[] | null = null;

  if (isFeatured) {
    data = structuredClone(mockRooms.filter((room) => room.collection === 'landing'));
  } else if (isAvailable) {
    const filters = parseFilters(config.params);
    data = structuredClone(
      mockRooms.filter(
        (room) =>
          room.collection === 'home' &&
          room.status === 'available' &&
          matchesFilters(room, filters),
      ),
    );
  } else if (isDetail && detailMatch) {
    const id = decodeURIComponent(detailMatch[1]);
    const found = mockRooms.find((room) => room.id === id);
    if (!found) {
      throw new MockHttpError('Không tìm thấy phòng trọ.', 404, 'Not Found');
    }
    data = structuredClone(found);
  } else if (isBuildings) {
    data = structuredClone(mockBuildings);
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config };
};

export function registerRoomsDiscoveryMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(roomsDiscoveryMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}
