export type RoomOccupancyStatus =
  | 'VACANT'
  | 'MAINTENANCE'
  | 'HELD'
  | 'RENTED';

export type RoomVisibilityStatus = 'VISIBLE' | 'HIDDEN';

export type LandlordAmenityScope = 'PROPERTY' | 'ROOM' | 'BOTH';

export interface RoomServiceFeeInput {
  feeName: string;
  monthlyAmount: number;
  isRequired?: boolean;
}

export interface LandlordRoomServiceFeeDTO {
  id: string;
  feeName: string;
  monthlyAmount: number;
  isRequired: boolean;
}

export interface LandlordRoomAmenityDTO {
  id: string;
  name: string;
  scope: LandlordAmenityScope;
}

export interface LandlordRoomImageDTO {
  id: string;
  imageUrl: string;
  sortOrder: number;
  createdAt?: string;
}

export interface RoomStatusSummaryDTO {
  total: number;
  vacant: number;
  maintenance: number;
  rented: number;
  held: number;
  visible: number;
  hidden: number;
}

export interface CreateRoomRequest {
  roomCode: string;
  description?: string | null;
  floor?: number | null;
  areaM2: number;
  maxOccupants: number;
  monthlyRent: number;
  depositRequired: number;
  electricityRate: number;
  waterRate: number;
  amenityIds?: string[];
  serviceFees?: RoomServiceFeeInput[];
}

export type UpdateRoomRequest = CreateRoomRequest;

export interface UpdateOperationalStatusRequest {
  occupancyStatus: RoomOccupancyStatus;
}

export interface UpdateVisibilityRequest {
  visibilityStatus: RoomVisibilityStatus;
}

export interface LandlordRoomsQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  occupancyStatus?: RoomOccupancyStatus;
  visibilityStatus?: RoomVisibilityStatus;
}

export interface LandlordRoomItemDTO {
  id: string;
  propertyId: string;
  roomCode: string;
  description?: string | null;
  floor?: number | null;
  areaM2: number;
  maxOccupants: number;
  monthlyRent: number;
  depositRequired: number;
  electricityRate?: number;
  waterRate?: number;
  occupancyStatus: RoomOccupancyStatus;
  visibilityStatus: RoomVisibilityStatus;
  isArchived: boolean;
  coverImageUrl?: string | null;
  totalImages?: number;
  createdAt: string;
}

export interface LandlordRoomDetailResponse {
  id: string;
  propertyId: string;
  roomCode: string;
  description?: string | null;
  floor?: number | null;
  areaM2: number;
  maxOccupants: number;
  monthlyRent: number;
  depositRequired: number;
  electricityRate: number;
  waterRate: number;
  occupancyStatus: RoomOccupancyStatus;
  visibilityStatus: RoomVisibilityStatus;
  isArchived: boolean;
  amenities: LandlordRoomAmenityDTO[];
  serviceFees: LandlordRoomServiceFeeDTO[];
  images: LandlordRoomImageDTO[];
  createdAt: string;
}

export interface PaginatedLandlordRoomsResponse {
  items: LandlordRoomItemDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  summary: RoomStatusSummaryDTO;
}
