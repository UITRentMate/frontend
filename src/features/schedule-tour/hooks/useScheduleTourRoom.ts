import { useQuery } from '@tanstack/react-query';

import roomDiscoveryApi from '@/features/room-discovery/api/roomDiscoveryApi';
import { FALLBACK_ROOM_IMAGE } from '@/features/rooms/utils/discoveryMappers';
import { isValidUuid } from '@/utils/contractValidators';

import type { RoomTourSnapshot } from '../types';
import { scheduleTourKeys } from './scheduleTourKeys';

export function useScheduleTourRoom(roomId: string) {
  const valid = isValidUuid(roomId);
  return useQuery<RoomTourSnapshot | null, Error>({
    queryKey: scheduleTourKeys.detail(roomId),
    queryFn: async ({ signal }) => {
      const dto = await roomDiscoveryApi.getPublicRoomDetail(roomId, signal);
      const sortedImages = [...dto.images].sort((a, b) => a.sortOrder - b.sortOrder);
      const landlordName = dto.landlord.fullName?.trim() || 'Chủ trọ RentMate';
      const avatarText = landlordName
        .split(/\s+/)
        .slice(-2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'CT';

      return {
        id: dto.roomId,
        roomCode: dto.roomCode,
        title: dto.title,
        buildingName: dto.property.name,
        monthlyRent: Number(dto.pricing.monthlyRent),
        deposit: Number(dto.pricing.depositRequired),
        electricityCost: Number(dto.pricing.electricityRate),
        waterCost: Number(dto.pricing.waterRate),
        area: Number(dto.areaM2),
        address: dto.property.address,
        imageUrl: sortedImages[0]?.imageUrl ?? dto.property.coverImageUrl ?? FALLBACK_ROOM_IMAGE,
        photosCount: sortedImages.length,
        landlord: {
          name: landlordName,
          avatarText,
          role: 'Chủ trọ',
          isVerified: dto.landlord.isVerified,
          approvalRate: 0,
          responseTime: 'Chưa cập nhật',
        },
      };
    },
    enabled: valid,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export default useScheduleTourRoom;
