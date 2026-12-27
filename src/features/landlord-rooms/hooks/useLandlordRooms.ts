import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  landlordPropertyKeys,
  publicPropertyKeys,
} from '@/features/landlord-properties/hooks/landlordPropertyKeys';
import { publicRoomDiscoveryKeys } from '@/features/room-discovery/hooks/roomDiscoveryKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import { landlordRoomsApi } from '../api/landlordRoomsApi';
import type {
  CreateRoomRequest,
  LandlordRoomDetailResponse,
  LandlordRoomsQueryParams,
  UpdateOperationalStatusRequest,
  UpdateRoomRequest,
  UpdateVisibilityRequest,
} from '../types';
import { landlordRoomKeys } from './landlordRoomKeys';

function invalidateAfterRoomChange(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  room: LandlordRoomDetailResponse,
): void {
  queryClient.setQueryData(landlordRoomKeys.detail(userId, room.id), room);
  void queryClient.invalidateQueries({
    queryKey: landlordRoomKeys.property(userId, room.propertyId),
  });
  void queryClient.invalidateQueries({
    queryKey: landlordPropertyKeys.detail(userId, room.propertyId),
  });
  void queryClient.invalidateQueries({
    queryKey: landlordPropertyKeys.lists(userId),
  });
  void queryClient.invalidateQueries({
    queryKey: publicPropertyKeys.detail(room.propertyId),
  });
  void queryClient.invalidateQueries({
    queryKey: publicRoomDiscoveryKeys.detail(room.id),
  });
  void queryClient.invalidateQueries({
    queryKey: publicRoomDiscoveryKeys.searches(),
  });
}

export function useLandlordRooms(
  propertyId: string,
  params?: LandlordRoomsQueryParams,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = propertyId.trim();

  return useQuery({
    queryKey: landlordRoomKeys.list(userId, trimmed, params),
    queryFn: ({ signal }) =>
      landlordRoomsApi.listByProperty(trimmed, params, signal),
    enabled: user?.role === 'landlord' && isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function useLandlordRoomDetail(roomId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = roomId.trim();

  return useQuery({
    queryKey: landlordRoomKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => landlordRoomsApi.getDetail(trimmed, signal),
    enabled: user?.role === 'landlord' && isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateLandlordRoom() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: CreateRoomRequest;
    }) => landlordRoomsApi.create(propertyId, payload),
    onSuccess: (created) => invalidateAfterRoomChange(queryClient, userId, created),
  });
}

export function useUpdateLandlordRoom() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload: UpdateRoomRequest;
    }) => landlordRoomsApi.update(roomId, payload),
    onSuccess: (updated) => invalidateAfterRoomChange(queryClient, userId, updated),
  });
}

export function useUpdateRoomOperationalStatus() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload: UpdateOperationalStatusRequest;
    }) => landlordRoomsApi.updateOperationalStatus(roomId, payload),
    onSuccess: (updated) => invalidateAfterRoomChange(queryClient, userId, updated),
  });
}

export function useUpdateRoomVisibility() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload: UpdateVisibilityRequest;
    }) => landlordRoomsApi.updateVisibility(roomId, payload),
    onSuccess: (updated) => invalidateAfterRoomChange(queryClient, userId, updated),
  });
}
