export type BackendPropertyStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface BackendAmenityDTO {
  id: string;
  name: string;
  scope: string;
}

export interface CreatePropertyRequest {
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  houseRules?: string | null;
  coverImageUrl?: string | null;
  amenityIds?: string[];
}

export type UpdatePropertyRequest = CreatePropertyRequest;

export interface LandlordPropertiesQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: BackendPropertyStatus;
}

export interface LandlordPropertyStatsDTO {
  totalRooms: number;
  vacantRooms: number;
  occupiedRooms: number;
  maintenanceRooms: number;
}

export interface LandlordPropertyCardDTO {
  id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  houseRules?: string | null;
  coverImageUrl?: string | null;
  status: BackendPropertyStatus;
  stats: LandlordPropertyStatsDTO;
  amenities?: BackendAmenityDTO[];
  createdAt: string;
}

export interface LandlordPropertyRoomItemDTO {
  id: string;
  roomCode: string;
  floor?: number | null;
  areaM2?: number;
  maxOccupants?: number;
  monthlyRent: number;
  depositRequired: number;
  occupancyStatus: string;
  visibilityStatus: string;
  isArchived: boolean;
}

export interface LandlordPropertyDetailResponse {
  id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  houseRules?: string | null;
  coverImageUrl?: string | null;
  status: BackendPropertyStatus;
  stats: LandlordPropertyStatsDTO;
  amenities: BackendAmenityDTO[];
  rooms: LandlordPropertyRoomItemDTO[];
  createdAt: string;
}

export interface PaginatedLandlordPropertiesResponse {
  items: LandlordPropertyCardDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PublicLandlordProfileDTO {
  id: string;
  fullName: string;
}

export interface PublicRoomSummaryDTO {
  id: string;
  roomCode: string;
  floor?: number | null;
  areaM2: number;
  maxOccupants: number;
  monthlyRent: number;
  depositRequired: number;
  coverImageUrl?: string | null;
}

export interface PublicPropertyDetailResponse {
  id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  houseRules?: string | null;
  coverImageUrl?: string | null;
  landlord: PublicLandlordProfileDTO;
  amenities: BackendAmenityDTO[];
  rooms: PublicRoomSummaryDTO[];
  totalVacantRooms: number;
}

export interface SuccessMessageResponse {
  success: boolean;
  message: string;
}
