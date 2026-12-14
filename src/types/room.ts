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

/**
 * Mô hình hiển thị của một phòng. Ánh xạ từ schema backend (Prisma):
 *  - Room:      roomCode, floor, areaM2, maxOccupants, monthlyRent→priceVnd, depositRequired→depositVnd,
 *               electricityRate→electricityPerKwhVnd, waterRate→waterPerM3Vnd, occupancyStatus→status
 *  - RoomImage: imageUrl (sortOrder) → images[]
 *  - Property:  name→propertyName, houseRules (text, mỗi dòng một quy định), address (text)
 *  - RoomServiceFee → serviceFees[]
 * Các trường CHƯA có trong schema (cần thống nhất với Backend): name (tiêu đề tin), description,
 * rentalConditions, address tách ward/district/city, roomType.
 */
export interface Room {
  id: string;
  /** Mã phòng, vd "P.101" (Room.roomCode) */
  roomCode: string;
  floor?: number;
  /** Tiêu đề tin đăng theo Figma – chưa có trong schema */
  name: string;
  /** Loại phòng hiển thị trên Landing (vd: "Studio ban công") */
  roomType?: string;
  /** Phòng thuộc danh sách của trang nào trong Figma */
  collection: 'home' | 'landing';
  /** Địa chỉ ngắn hiển thị trên card (theo Figma), vd: "P. 25, Q. Bình Thạnh" */
  shortAddress?: string;
  /** URL ảnh; ảnh đầu tiên là ảnh đại diện */
  images: string[];
  address: RoomAddress;
  propertyName: string;
  areaM2: number;
  maxOccupants: number;
  status: RoomStatus;
  priceVnd: number;
  depositVnd: number;
  electricityPerKwhVnd: number;
  waterPerM3Vnd: number;
  serviceFees: ServiceFee[];
  roomAmenities: Amenity[];
  propertyAmenities: Amenity[];
  description: string;
  rentalConditions: string[];
  /** Property.houseRules: văn bản, mỗi dòng một quy định */
  houseRules: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  district: string;
  image: string;
  availableRooms: number;
}

export interface RoomFilters {
  keyword: string;
  /** '' = tất cả khu vực */
  district: string;
  /** 0 = không giới hạn (VND/tháng) */
  maxPrice: number;
  /** '' = tất cả tiện nghi */
  amenity: string;
}
