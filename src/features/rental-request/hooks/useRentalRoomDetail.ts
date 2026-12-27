import { useQuery } from '@tanstack/react-query';

import roomDiscoveryApi from '@/features/room-discovery/api/roomDiscoveryApi';
import { FALLBACK_ROOM_IMAGE } from '@/features/rooms/utils/discoveryMappers';
import { isValidUuid } from '@/utils/contractValidators';

import type { RentalRoomDetail } from '../types';
import { rentalRequestKeys } from './rentalRequestKeys';

export function useRentalRoomDetail(roomId: string) {
  const valid = isValidUuid(roomId);
  return useQuery<RentalRoomDetail | null, Error>({
    queryKey: rentalRequestKeys.roomDetail(roomId),
    queryFn: async ({ signal }) => {
      const dto = await roomDiscoveryApi.getPublicRoomDetail(roomId, signal);
      const sortedImages = [...dto.images].sort((a, b) => a.sortOrder - b.sortOrder);
      const landlordName = dto.landlord.fullName?.trim() || 'Chủ trọ RentMate';
      const avatarText = landlordName
        .split(/\s+/)
        .slice(-2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'CT';
      const serviceFee = dto.serviceFees.reduce((sum, fee) => sum + Number(fee.monthlyAmount), 0);
      const amenityNames = [
        ...dto.amenities.roomAmenities.map((a) => a.name.toLowerCase()),
        ...dto.amenities.propertyAmenities.map((a) => a.name.toLowerCase()),
      ];

      return {
        id: dto.roomId,
        roomCode: dto.roomCode,
        title: dto.title,
        buildingName: dto.property.name,
        address: dto.property.address,
        isAvailable: dto.occupancyStatus === 'VACANT',
        statusLabel: dto.occupancyStatus === 'VACANT' ? 'Còn trống' : 'Tạm ngưng nhận khách',
        specs: {
          area: Number(dto.areaM2),
          maxTenants: dto.maxOccupants,
          furnished: amenityNames.some((n) => n.includes('giường') || n.includes('tủ') || n.includes('máy lạnh')),
          hasBalcony: amenityNames.some((n) => n.includes('ban công')),
        },
        financials: {
          monthlyRent: Number(dto.pricing.monthlyRent),
          deposit: Number(dto.pricing.depositRequired),
          electricityCost: Number(dto.pricing.electricityRate),
          waterCost: Number(dto.pricing.waterRate),
          serviceFee,
        },
        landlord: {
          name: landlordName,
          avatarText,
          isVerified: dto.landlord.isVerified,
          approvalRate: 0,
          responseTime: 'Chưa cập nhật',
        },
        imageUrl: sortedImages[0]?.imageUrl ?? dto.property.coverImageUrl ?? FALLBACK_ROOM_IMAGE,
      };
    },
    enabled: valid,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}
