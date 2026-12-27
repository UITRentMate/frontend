import type {
  LandlordPropertyCardDTO,
  LandlordPropertyDetailResponse,
} from '@/features/landlord-properties/types';
import type {
  LandlordRoomDetailResponse,
  LandlordRoomItemDTO,
  RoomOccupancyStatus,
} from '@/features/landlord-rooms/types';
import type { ManagedRoom, RoomStatus } from '@/features/rooms/types';

import type { ManagedProperty } from '../types';

export interface AddressParts {
  street: string;
  ward: string;
  district: string;
  city: string;
}

export function buildAddressString(parts: AddressParts): string {
  return [parts.street, parts.ward, parts.district, parts.city]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}

export function parseAddressParts(address: string): AddressParts {
  const parts = address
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
    street: address.trim(),
    ward: '',
    district: '',
    city: '',
  };
}

export function mapOccupancyToUiStatus(occupancy: RoomOccupancyStatus | string): RoomStatus {
  switch (occupancy) {
    case 'HELD':
      return 'reserved';
    case 'RENTED':
      return 'occupied';
    case 'MAINTENANCE':
      return 'maintenance';
    case 'VACANT':
    default:
      return 'vacant';
  }
}

export function mapPropertyCardToManagedProperty(
  dto: LandlordPropertyCardDTO,
  detail?: LandlordPropertyDetailResponse,
): ManagedProperty {
  const address = detail?.address ?? dto.address;
  const parsed = parseAddressParts(address);
  const amenitiesList = detail?.amenities ?? dto.amenities ?? [];
  const roomsList = detail?.rooms ?? [];
  const floors = Array.from(
    new Set(
      roomsList
        .map((room) => room.floor)
        .filter((floor): floor is number => typeof floor === 'number' && Number.isInteger(floor)),
    ),
  ).sort((a, b) => a - b);
  const status = detail?.status ?? dto.status;

  return {
    id: dto.id,
    name: detail?.name ?? dto.name,
    updatedAtLabel: new Date(dto.createdAt).toLocaleDateString('vi-VN'),
    city: parsed.city,
    district: parsed.district,
    ward: parsed.ward,
    street: parsed.street,
    latitude: detail?.latitude ?? dto.latitude ?? null,
    longitude: detail?.longitude ?? dto.longitude ?? null,
    floors,
    amenities: amenitiesList.map((item) => item.name),
    amenityIds: amenitiesList.map((item) => item.id),
    houseRules: detail?.houseRules ?? dto.houseRules ?? null,
    coverImageUrl: detail?.coverImageUrl ?? dto.coverImageUrl ?? null,
    backendStatus: status,
    stats: detail?.stats ?? dto.stats,
    gateMode: 'free',
    safetyRules: [],
    isArchived: status === 'ARCHIVED',
  };
}

export function mapRoomItemToManagedRoom(
  dto: LandlordRoomItemDTO,
  detail?: LandlordRoomDetailResponse,
): ManagedRoom {
  const sortedImages = detail?.images
    ? [...detail.images].sort((a, b) => a.sortOrder - b.sortOrder)
    : undefined;
  const rawFloor = detail?.floor !== undefined ? detail.floor : (dto.floor ?? null);
  const occupancyStatus = detail?.occupancyStatus ?? dto.occupancyStatus;
  const visibilityStatus = detail?.visibilityStatus ?? dto.visibilityStatus;
  const amenities = detail?.amenities ?? [];
  const serviceFees = detail?.serviceFees?.map((fee) => ({
    id: fee.id,
    name: fee.feeName,
    amount: Number(fee.monthlyAmount),
    unit: '/phòng',
    enabled: true,
  }));

  return {
    id: dto.id,
    propertyId: dto.propertyId,
    code: detail?.roomCode ?? dto.roomCode,
    description:
      detail?.description !== undefined ? detail.description : (dto.description ?? null),
    floor: rawFloor ?? 0,
    floorRaw: rawFloor,
    status: mapOccupancyToUiStatus(occupancyStatus),
    occupancyStatus,
    visibilityStatus,
    isArchived: detail?.isArchived ?? dto.isArchived,
    image:
      sortedImages?.[0]?.imageUrl ??
      dto.coverImageUrl ??
      undefined,
    images: sortedImages,
    totalImages: sortedImages?.length ?? dto.totalImages ?? (dto.coverImageUrl ? 1 : 0),
    area: Number(detail?.areaM2 ?? dto.areaM2),
    capacity: detail?.maxOccupants ?? dto.maxOccupants,
    amenities: amenities.map((item) => item.name),
    amenityIds: amenities.map((item) => item.id),
    monthlyRent: Number(detail?.monthlyRent ?? dto.monthlyRent),
    depositAmount: Number(detail?.depositRequired ?? dto.depositRequired),
    electricityRate:
      detail?.electricityRate !== undefined
        ? Number(detail.electricityRate)
        : dto.electricityRate !== undefined
          ? Number(dto.electricityRate)
          : undefined,
    waterRate:
      detail?.waterRate !== undefined
        ? Number(detail.waterRate)
        : dto.waterRate !== undefined
          ? Number(dto.waterRate)
          : undefined,
    isPublished: visibilityStatus === 'VISIBLE',
    serviceFees,
  };
}

function neutralizeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const trimmedStart = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = trimmedStart.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportManagedRoomsToCsv(rooms: ManagedRoom[]): string {
  const header = [
    'Mã phòng',
    'Tầng',
    'Trạng thái',
    'Hiển thị',
    'Diện tích (m2)',
    'Sức chứa',
    'Giá thuê (VND)',
    'Tiền cọc (VND)',
    'Khách thuê',
  ]
    .map(neutralizeCsvCell)
    .join(',');

  const rows = rooms.map((room) =>
    [
      room.code,
      room.floorRaw === null ? '' : room.floor,
      room.occupancyStatus ?? room.status,
      room.isPublished ? 'VISIBLE' : 'HIDDEN',
      room.area,
      room.capacity,
      room.monthlyRent ?? '',
      room.depositAmount ?? '',
      room.guestName ?? '',
    ]
      .map(neutralizeCsvCell)
      .join(','),
  );

  return [header, ...rows].join('\n');
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

const BACKEND_MAX_PAGE_SIZE = 50;

export async function fetchAllPages<T>(
  fetchPage: (page: number, pageSize: number) => Promise<PaginatedResult<T>>,
  requestedPageSize = BACKEND_MAX_PAGE_SIZE,
): Promise<T[]> {
  const pageSize = Math.max(1, Math.min(BACKEND_MAX_PAGE_SIZE, Math.floor(requestedPageSize)));
  const collected: T[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await fetchPage(page, pageSize);
    collected.push(...result.items);
    totalPages = result.totalPages > 0 ? result.totalPages : 1;
    if (result.items.length === 0) break;
    page += 1;
  }

  return collected;
}

export interface LivePropertyFormErrors {
  name?: string;
  city?: string;
  district?: string;
  ward?: string;
  street?: string;
  houseRules?: string;
}

export function validateLivePropertyForm(values: {
  name: string;
  city: string;
  district: string;
  ward: string;
  street: string;
  houseRules?: string;
}): LivePropertyFormErrors {
  const errors: LivePropertyFormErrors = {};
  if (!values.name.trim()) {
    errors.name = 'Vui lòng nhập tên khu trọ.';
  } else if (values.name.trim().length > 200) {
    errors.name = 'Tên khu trọ không được vượt quá 200 ký tự.';
  }
  if (!values.city.trim()) errors.city = 'Vui lòng nhập tỉnh / thành phố.';
  if (!values.district.trim()) errors.district = 'Vui lòng nhập quận / huyện.';
  if (!values.ward.trim()) errors.ward = 'Vui lòng nhập phường / xã.';
  if (!values.street.trim()) errors.street = 'Vui lòng nhập số nhà, tên đường.';

  const fullAddress = buildAddressString(values);
  if (fullAddress.length > 500) {
    errors.street = 'Địa chỉ đầy đủ không được vượt quá 500 ký tự.';
  }
  if ((values.houseRules ?? '').trim().length > 2000) {
    errors.houseRules = 'Nội quy khu trọ không được vượt quá 2000 ký tự.';
  }
  return errors;
}

export const MAX_ROOM_MONEY_AMOUNT = 999_999_999_999; // DECIMAL(14, 2)
export const MAX_ROOM_UTILITY_RATE = 9_999_999_999; // DECIMAL(12, 2)

export interface LiveRoomFormErrors {
  code?: string;
  description?: string;
  floor?: string;
  area?: string;
  capacity?: string;
  monthlyRent?: string;
  depositRequired?: string;
  electricityRate?: string;
  waterRate?: string;
}

export function validateLiveRoomForm(
  values: {
    code: string;
    description?: string;
    floor: string;
    area: string;
    capacity: string;
    monthlyRent?: string;
    depositRequired?: string;
    electricityRate?: string;
    waterRate?: string;
  },
  existingRooms: ManagedRoom[],
  propertyId: string,
): LiveRoomFormErrors {
  const errors: LiveRoomFormErrors = {};
  if ((values.description ?? '').trim().length > 2000) {
    errors.description = 'Mô tả phòng không được vượt quá 2000 ký tự.';
  }
  const normalizedCode = values.code.trim().toLocaleLowerCase('vi-VN');
  if (!normalizedCode) {
    errors.code = 'Vui lòng nhập mã phòng.';
  } else if (values.code.trim().length > 50) {
    errors.code = 'Mã phòng không được vượt quá 50 ký tự.';
  } else if (
    existingRooms.some(
      (room) =>
        room.propertyId === propertyId &&
        room.code.trim().toLocaleLowerCase('vi-VN') === normalizedCode,
    )
  ) {
    errors.code = 'Mã phòng đã tồn tại trong khu trọ này.';
  }

  if (values.floor.trim() !== '') {
    const floorNum = Number(values.floor);
    if (!Number.isInteger(floorNum) || floorNum < 0 || floorNum > 200) {
      errors.floor = 'Tầng phải là số nguyên từ 0 đến 200 (hoặc để trống).';
    }
  }

  const areaNum = Number(values.area);
  if (!values.area.trim() || !Number.isFinite(areaNum) || areaNum <= 0 || areaNum > 1000) {
    errors.area = 'Diện tích phải lớn hơn 0 và tối đa 1000 m².';
  }

  const capacityNum = Number(values.capacity);
  if (
    !values.capacity.trim() ||
    !Number.isInteger(capacityNum) ||
    capacityNum < 1 ||
    capacityNum > 50
  ) {
    errors.capacity = 'Sức chứa phải là số nguyên từ 1 đến 50 người.';
  }

  const rentStr = values.monthlyRent ?? '';
  const rentNum = Number(rentStr);
  if (!rentStr.trim() || !Number.isFinite(rentNum) || rentNum < 0) {
    errors.monthlyRent = 'Giá thuê phải là số không âm.';
  } else if (rentNum > MAX_ROOM_MONEY_AMOUNT) {
    errors.monthlyRent = 'Giá thuê tối đa 999.999.999.999 đ/tháng.';
  }

  const depositStr = values.depositRequired ?? '';
  const depositNum = Number(depositStr);
  if (!depositStr.trim() || !Number.isFinite(depositNum) || depositNum < 0) {
    errors.depositRequired = 'Tiền cọc phải là số không âm.';
  } else if (depositNum > MAX_ROOM_MONEY_AMOUNT) {
    errors.depositRequired = 'Tiền cọc tối đa 999.999.999.999 đ.';
  }

  const elecStr = values.electricityRate ?? '';
  const elecNum = Number(elecStr);
  if (!elecStr.trim() || !Number.isFinite(elecNum) || elecNum < 0) {
    errors.electricityRate = 'Đơn giá điện phải là số không âm.';
  } else if (elecNum > MAX_ROOM_UTILITY_RATE) {
    errors.electricityRate = 'Đơn giá điện tối đa 9.999.999.999 đ/kWh.';
  }

  const waterStr = values.waterRate ?? '';
  const waterNum = Number(waterStr);
  if (!waterStr.trim() || !Number.isFinite(waterNum) || waterNum < 0) {
    errors.waterRate = 'Đơn giá nước phải là số không âm.';
  } else if (waterNum > MAX_ROOM_UTILITY_RATE) {
    errors.waterRate = 'Đơn giá nước tối đa 9.999.999.999 đ/m³.';
  }

  return errors;
}

export interface LiveRoomPricingFormErrors {
  description?: string;
  monthlyRent?: string;
  depositAmount?: string;
  electricityRate?: string;
  waterRate?: string;
  serviceFees?: string;
}

export function validateLiveRoomPricingForm(values: {
  description?: string;
  monthlyRent: string;
  depositAmount: string;
  electricityRate: string;
  waterRate: string;
  serviceFees: Array<{ name: string; amount: number; enabled: boolean }>;
}): LiveRoomPricingFormErrors {
  const errors: LiveRoomPricingFormErrors = {};
  if ((values.description ?? '').trim().length > 2000) {
    errors.description = 'Mô tả phòng không được vượt quá 2000 ký tự.';
  }
  const rent = Number(values.monthlyRent);
  const deposit = Number(values.depositAmount);
  const electricity = Number(values.electricityRate);
  const water = Number(values.waterRate);

  if (!values.monthlyRent.trim() || !Number.isFinite(rent) || rent < 0) {
    errors.monthlyRent = 'Giá thuê niêm yết phải là số không âm.';
  } else if (rent > MAX_ROOM_MONEY_AMOUNT) {
    errors.monthlyRent = 'Giá thuê niêm yết tối đa 999.999.999.999 đ/tháng.';
  }
  if (!values.depositAmount.trim() || !Number.isFinite(deposit) || deposit < 0) {
    errors.depositAmount = 'Tiền cọc cam kết phải là số không âm.';
  } else if (deposit > MAX_ROOM_MONEY_AMOUNT) {
    errors.depositAmount = 'Tiền cọc cam kết tối đa 999.999.999.999 đ.';
  }
  if (!values.electricityRate.trim() || !Number.isFinite(electricity) || electricity < 0) {
    errors.electricityRate = 'Đơn giá điện phải là số không âm.';
  } else if (electricity > MAX_ROOM_UTILITY_RATE) {
    errors.electricityRate = 'Đơn giá điện tối đa 9.999.999.999 đ/kWh.';
  }
  if (!values.waterRate.trim() || !Number.isFinite(water) || water < 0) {
    errors.waterRate = 'Đơn giá nước theo đồng hồ phải là số không âm.';
  } else if (water > MAX_ROOM_UTILITY_RATE) {
    errors.waterRate = 'Đơn giá nước theo đồng hồ tối đa 9.999.999.999 đ/m³.';
  }

  const invalidFee = values.serviceFees.find(
    (fee) =>
      fee.enabled &&
      (!fee.name.trim() ||
        !Number.isFinite(fee.amount) ||
        fee.amount < 0 ||
        fee.amount > MAX_ROOM_MONEY_AMOUNT),
  );
  if (invalidFee) {
    errors.serviceFees =
      'Phụ phí được bật phải có tên và số tiền hợp lệ (0 – 999.999.999.999 đ).';
  }

  return errors;
}
