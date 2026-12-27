import type { PublicPropertyDetailResponse } from '@/features/landlord-properties/types';
import type {
  PublicRoomDetailDTO,
  RoomCardDTO,
} from '@/features/room-discovery/types';
import type { Building, Room, RoomAddress } from '@/types/room';

import type { DistrictCountItem } from '../types';

export const FALLBACK_ROOM_IMAGE = '/assets/0ad3e.png';

export function parseDiscoveryAddress(rawAddress: string): RoomAddress {
  const parts = rawAddress
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 4) {
    return {
      street: parts.slice(0, parts.length - 3).join(', '),
      ward: parts[parts.length - 3],
      district: parts[parts.length - 2],
      city: parts[parts.length - 1],
    };
  }
  if (parts.length === 3) {
    return {
      street: parts[0],
      ward: '',
      district: parts[1],
      city: parts[2],
    };
  }
  if (parts.length === 2) {
    return {
      street: parts[0],
      ward: '',
      district: parts[1],
      city: '',
    };
  }
  return {
    street: rawAddress.trim(),
    ward: '',
    district: '',
    city: '',
  };
}

export function formatShortAddress(address: RoomAddress, rawAddress: string): string {
  const segments = [address.ward, address.district].filter(Boolean);
  return segments.length > 0 ? segments.join(', ') : rawAddress.trim();
}

export function mapRoomCardDtoToRoom(
  dto: RoomCardDTO,
  collection: 'home' | 'landing' = 'home',
): Room {
  const address = parseDiscoveryAddress(dto.address);
  const image = dto.coverImageUrl?.trim() || FALLBACK_ROOM_IMAGE;

  return {
    id: dto.roomId,
    roomCode: dto.roomCode,
    name: dto.title || `Phòng ${dto.roomCode}`,
    collection,
    shortAddress: formatShortAddress(address, dto.address),
    images: [image],
    address,
    propertyId: dto.propertyId,
    propertyName: dto.propertyName,
    latitude: dto.latitude ?? null,
    longitude: dto.longitude ?? null,
    areaM2: Number(dto.areaM2),
    maxOccupants: dto.maxOccupants,
    status: 'available',
    priceVnd: Number(dto.monthlyRent),
    depositVnd: 0,
    electricityPerKwhVnd: 0,
    waterPerM3Vnd: 0,
    serviceFees: [],
    roomAmenities: dto.amenities.map((label, idx) => ({
      id: `${dto.roomId}-amenity-${idx}`,
      label,
    })),
    propertyAmenities: [],
    description: '',
    rentalConditions: [],
    houseRules: '',
  };
}

export function mapPublicRoomDetailDtoToRoom(dto: PublicRoomDetailDTO): Room {
  const address = parseDiscoveryAddress(dto.property.address);
  const sortedImages = [...dto.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => img.imageUrl)
    .filter(Boolean);
  const images =
    sortedImages.length > 0
      ? sortedImages
      : [dto.property.coverImageUrl?.trim() || FALLBACK_ROOM_IMAGE];
  const floorLabel =
    dto.floor === 0
      ? 'Tầng trệt'
      : dto.floor !== null
        ? `Tầng ${dto.floor}`
        : undefined;

  return {
    id: dto.roomId,
    roomCode: dto.roomCode,
    floor: dto.floor ?? undefined,
    floorLabel,
    name: dto.title || `Phòng ${dto.roomCode}`,
    collection: 'home',
    shortAddress: formatShortAddress(address, dto.property.address),
    isVerifiedOwner: dto.landlord.isVerified,
    totalImagesCount: sortedImages.length,
    images,
    address,
    propertyId: dto.property.id,
    propertyName: dto.property.name,
    latitude: dto.property.latitude ?? null,
    longitude: dto.property.longitude ?? null,
    areaM2: Number(dto.areaM2),
    maxOccupants: dto.maxOccupants,
    status: 'available',
    priceVnd: Number(dto.pricing.monthlyRent),
    depositVnd: Number(dto.pricing.depositRequired),
    electricityPerKwhVnd: Number(dto.pricing.electricityRate),
    waterPerM3Vnd: Number(dto.pricing.waterRate),
    serviceFees: dto.serviceFees.map((fee) => ({
      id: fee.id,
      feeName: fee.feeName,
      monthlyAmountVnd: Number(fee.monthlyAmount),
      isRequired: fee.isRequired,
    })),
    roomAmenities: dto.amenities.roomAmenities.map((item) => ({
      id: item.id,
      label: item.name,
    })),
    propertyAmenities: dto.amenities.propertyAmenities.map((item) => ({
      id: item.id,
      label: item.name,
    })),
    description: dto.description?.trim() || 'Chủ trọ chưa cập nhật mô tả chi tiết cho phòng này.',
    rentalConditions: [
      `Tiền đặt cọc: ${Number(dto.pricing.depositRequired).toLocaleString('vi-VN')} đ`,
      `Sức chứa tối đa: ${dto.maxOccupants} người`,
    ],
    buildingSummary: {
      id: dto.property.id,
      name: dto.property.name,
      address: dto.property.address,
      district: address.district,
      latitude: dto.property.latitude ?? null,
      longitude: dto.property.longitude ?? null,
      image: dto.property.coverImageUrl?.trim() || images[0],
      floorsLabel: floorLabel ?? 'Liên hệ chủ trọ',
      availableLabel: `Còn ${dto.property.summary.vacantRooms}/${dto.property.summary.totalRooms} phòng trống`,
      safetyNote: 'Thông tin khu trọ được quản lý trực tiếp bởi chủ trọ trên RentMate.',
    },
    landlordSummary: {
      id: dto.landlord.id,
      name: dto.landlord.fullName,
      roleLabel: 'Chủ trọ trực tiếp',
      responseTimeLabel: 'Liên hệ qua RentMate',
      verificationLabel: dto.landlord.isVerified
        ? 'Đã xác minh danh tính'
        : 'Chưa xác minh danh tính',
    },
    houseRules: dto.property.houseRules ?? '',
  };
}

export function groupBuildingsFromRoomCards(items: RoomCardDTO[]): Building[] {
  const byProperty = new Map<string, Building>();

  for (const card of items) {
    const existing = byProperty.get(card.propertyId);
    const candidateImage = card.coverImageUrl?.trim() || '';
    const rent = Number(card.monthlyRent);
    if (existing) {
      existing.availableRooms += 1;
      if (Number.isFinite(rent) && rent > 0) {
        existing.minRent =
          existing.minRent !== undefined ? Math.min(existing.minRent, rent) : rent;
        existing.maxRent =
          existing.maxRent !== undefined ? Math.max(existing.maxRent, rent) : rent;
      }
      if (existing.image === FALLBACK_ROOM_IMAGE && candidateImage) {
        existing.image = candidateImage;
      }
      continue;
    }

    const address = parseDiscoveryAddress(card.address);
    byProperty.set(card.propertyId, {
      id: card.propertyId,
      name: card.propertyName,
      address: card.address,
      district: address.district,
      latitude: card.latitude ?? null,
      longitude: card.longitude ?? null,
      image: candidateImage || FALLBACK_ROOM_IMAGE,
      availableRooms: 1,
      ...(Number.isFinite(rent) && rent > 0 ? { minRent: rent, maxRent: rent } : {}),
    });
  }

  return Array.from(byProperty.values());
}

export function buildDistrictCounts(items: RoomCardDTO[]): DistrictCountItem[] {
  const counts = new Map<string, DistrictCountItem>();
  for (const card of items) {
    const district = parseDiscoveryAddress(card.address).district.trim();
    if (!district) continue;
    const key = district.toLocaleLowerCase('vi');
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { district, count: 1 });
    }
  }
  return Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.district.localeCompare(b.district, 'vi'),
  );
}

export function mapPublicPropertyDetailToBuilding(
  dto: PublicPropertyDetailResponse,
): Building {
  const address = parseDiscoveryAddress(dto.address);
  const rents = dto.rooms
    .map((r) => Number(r.monthlyRent))
    .filter((n) => Number.isFinite(n) && n > 0);
  const minRent = rents.length > 0 ? Math.min(...rents) : undefined;
  const maxRent = rents.length > 0 ? Math.max(...rents) : undefined;
  return {
    id: dto.id,
    name: dto.name,
    address: dto.address,
    district: address.district,
    latitude: dto.latitude ?? null,
    longitude: dto.longitude ?? null,
    image: dto.coverImageUrl?.trim() || dto.rooms[0]?.coverImageUrl?.trim() || FALLBACK_ROOM_IMAGE,
    availableRooms: dto.totalVacantRooms,
    ...(minRent !== undefined ? { minRent, maxRent } : {}),
  };
}
