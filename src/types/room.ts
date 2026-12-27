export type RoomStatus = 'available' | 'reserved' | 'occupied';

/** Ứng với bảng `amenities` (name, scope = room | property). */
export interface Amenity {
  id: string;
  label: string;
  /** Tên file icon trong /public/assets (nếu có) */
  icon?: string;
}

export interface RoomAddress {
  street: string;
  ward: string;
  district: string;
  city: string;
}

/** Ứng với bảng `room_service_fees`. */
export interface ServiceFee {
  id: string;
  feeName: string;
  monthlyAmountVnd: number;
  isRequired: boolean;
}

export interface RoomContractCondition {
  id: string;
  label: string;
  value: string;
  subValue?: string;
  iconKey: 'deposit' | 'duration' | 'occupancy' | 'pet' | 'hours';
  fullWidth?: boolean;
}

export interface RoomBuildingSummary {
  id: string;
  name: string;
  address: string;
  district: string;
  latitude?: number | null;
  longitude?: number | null;
  image: string;
  floorsLabel: string;
  availableLabel: string;
  safetyNote: string;
}

export interface RoomLandlordSummary {
  id: string;
  name: string;
  roleLabel: string;
  responseTimeLabel: string;
  verificationLabel: string;
}

/**
 * Mô hình hiển thị của một phòng. Ánh xạ từ schema backend (Prisma):
 *  - Room:      roomCode, floor, areaM2, maxOccupants, monthlyRent→priceVnd, depositRequired→depositVnd,
 *               electricityRate→electricityPerKwhVnd, waterRate→waterPerM3Vnd, occupancyStatus→status
 *  - RoomImage: imageUrl (sortOrder) → images[]
 *  - Property:  name→propertyName, houseRules (text, mỗi dòng một quy định), address (text)
 *  - RoomServiceFee → serviceFees[]
 */
export interface Room {
  id: string;
  /** Mã phòng, vd "AG-302" (Room.roomCode) */
  roomCode: string;
  floor?: number;
  floorLabel?: string;
  /** Tiêu đề tin đăng theo Figma */
  name: string;
  /** Loại phòng hiển thị trên Landing / Detail (vd: "Studio ban công" / "Studio khép kín") */
  roomType?: string;
  furnitureLabel?: string;
  /** Phòng thuộc danh sách của trang nào trong Figma */
  collection: 'home' | 'landing';
  /** Địa chỉ ngắn hiển thị trên card (theo Figma), vd: "P. 25, Q. Bình Thạnh" */
  shortAddress?: string;
  nearbyLandmark?: string;
  isVerifiedOwner?: boolean;
  totalImagesCount?: number;
  /** URL ảnh; ảnh đầu tiên là ảnh đại diện */
  images: string[];
  address: RoomAddress;
  propertyId?: string;
  propertyName: string;
  latitude?: number | null;
  longitude?: number | null;
  areaM2: number;
  maxOccupants: number;
  status: RoomStatus;
  priceVnd: number;
  depositVnd: number;
  electricityPerKwhVnd: number;
  waterPerM3Vnd: number;
  serviceFees: ServiceFee[];
  parkingFeeLabel?: string;
  parkingFeeSubLabel?: string;
  billingNote?: string;
  roomAmenities: Amenity[];
  propertyAmenities: Amenity[];
  description: string;
  rentalConditions: string[];
  contractConditionCards?: RoomContractCondition[];
  moveInTimeLabel?: string;
  contractDurationLabel?: string;
  paymentCycleLabel?: string;
  buildingSummary?: RoomBuildingSummary;
  landlordSummary?: RoomLandlordSummary;
  /** Property.houseRules: văn bản, mỗi dòng một quy định */
  houseRules: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  district: string;
  latitude?: number | null;
  longitude?: number | null;
  image: string;
  availableRooms: number;
  minRent?: number;
  maxRent?: number;
}

export interface RoomFilters {
  keyword: string;
  /** '' = tất cả khu vực */
  district: string;
  /** Giá tối thiểu (VND/tháng), tùy chọn */
  minPrice?: number;
  /** 0 = không giới hạn (VND/tháng) */
  maxPrice: number;
  /** Diện tích tối thiểu (m²), tùy chọn */
  minArea?: number;
  /** Sức chứa tối thiểu (số người), tùy chọn */
  capacity?: number;
  /** '' = tất cả tiện nghi (UUID v4 khi chọn từ GET /api/v1/amenities?scope=ROOM) */
  amenity: string;
  /** Tùy chọn: danh sách nhiều UUID v4 tiện ích */
  amenities?: string[];
  /** Tùy chọn: lọc theo khung nhìn bản đồ (bbox) */
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
}
