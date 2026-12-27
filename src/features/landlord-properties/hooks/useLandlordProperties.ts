import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { publicRoomDiscoveryKeys } from '@/features/room-discovery/hooks/roomDiscoveryKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import { landlordPropertiesApi } from '../api/landlordPropertiesApi';
import type {
  CreatePropertyRequest,
  LandlordPropertiesQueryParams,
  UpdatePropertyRequest,
} from '../types';
import {
  landlordPropertyKeys,
  publicPropertyKeys,
} from './landlordPropertyKeys';

export function useLandlordProperties(params?: LandlordPropertiesQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: landlordPropertyKeys.list(userId, params),
    queryFn: ({ signal }) => landlordPropertiesApi.list(params, signal),
    enabled: user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useLandlordPropertyDetail(propertyId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = propertyId.trim();

  return useQuery({
    queryKey: landlordPropertyKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => landlordPropertiesApi.getDetail(trimmed, signal),
    enabled: user?.role === 'landlord' && isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function usePublicPropertyDetail(propertyId: string) {
  const trimmed = propertyId.trim();

  return useQuery({
    queryKey: publicPropertyKeys.detail(trimmed),
    queryFn: ({ signal }) =>
      landlordPropertiesApi.getPublicDetail(trimmed, signal),
    enabled: isValidUuidV4(trimmed),
    staleTime: 60_000,
  });
}

export function useCreateLandlordProperty() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreatePropertyRequest) =>
      landlordPropertiesApi.create(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(
        landlordPropertyKeys.detail(userId, created.id),
        created,
      );
      void queryClient.invalidateQueries({
        queryKey: landlordPropertyKeys.lists(userId),
      });
    },
  });
}

export function useUpdateLandlordProperty() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: UpdatePropertyRequest;
    }) => landlordPropertiesApi.update(propertyId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        landlordPropertyKeys.detail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: landlordPropertyKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicPropertyKeys.detail(updated.id),
      });
    },
  });
}

export function useArchiveLandlordProperty() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (propertyId: string) =>
      landlordPropertiesApi.archive(propertyId),
    onSuccess: (_, propertyId) => {
      void queryClient.invalidateQueries({
        queryKey: landlordPropertyKeys.user(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicPropertyKeys.detail(propertyId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.all,
      });
    },
  });
}
