import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  landlordPropertyKeys,
  publicPropertyKeys,
} from '@/features/landlord-properties/hooks/landlordPropertyKeys';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import { publicRoomDiscoveryKeys } from '@/features/room-discovery/hooks/roomDiscoveryKeys';
import { useAuth } from '@/hooks/useAuth';

import { mediaUploadsApi } from '../api/mediaUploadsApi';

export function useUploadPropertyCoverImage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      propertyId,
      coverImage,
    }: {
      propertyId: string;
      coverImage: File;
    }) => mediaUploadsApi.uploadPropertyCoverImage(propertyId, coverImage),
    onSuccess: (result) => {
      const { propertyId } = result.data;
      void queryClient.invalidateQueries({
        queryKey: landlordPropertyKeys.detail(userId, propertyId),
      });
      void queryClient.invalidateQueries({
        queryKey: landlordPropertyKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicPropertyKeys.detail(propertyId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.searches(),
      });
    },
  });
}

export function useUploadRoomImages() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      images,
    }: {
      roomId: string;
      propertyId?: string;
      images: File[];
    }) => mediaUploadsApi.uploadRoomImages(roomId, images),
    onSuccess: (result, variables) => {
      if (result.summary.succeeded <= 0) return;
      void queryClient.invalidateQueries({
        queryKey: landlordRoomKeys.detail(userId, variables.roomId),
      });
      if (variables.propertyId) {
        void queryClient.invalidateQueries({
          queryKey: landlordRoomKeys.property(userId, variables.propertyId),
        });
        void queryClient.invalidateQueries({
          queryKey: publicPropertyKeys.detail(variables.propertyId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.detail(variables.roomId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.searches(),
      });
    },
  });
}

export function useDeleteRoomImage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      roomId,
      imageId,
    }: {
      roomId: string;
      propertyId?: string;
      imageId: string;
    }) => mediaUploadsApi.deleteRoomImage(roomId, imageId),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: landlordRoomKeys.detail(userId, variables.roomId),
      });
      if (variables.propertyId) {
        void queryClient.invalidateQueries({
          queryKey: landlordRoomKeys.property(userId, variables.propertyId),
        });
        void queryClient.invalidateQueries({
          queryKey: publicPropertyKeys.detail(variables.propertyId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.detail(variables.roomId),
      });
      void queryClient.invalidateQueries({
        queryKey: publicRoomDiscoveryKeys.searches(),
      });
    },
  });
}
