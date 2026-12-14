import type { Amenity, Room } from '../../../types/room';

const asset = (file: string) => `/assets/${file}`;
const am = (label: string, icon?: string): Amenity => ({ id: label, label, icon });
const HCM = 'TP. Hồ Chí Minh';

/**
 * ===== NGUỒN DỮ LIỆU =====
 * Lấy từ export Figma: tên, ảnh, giá, diện tích, địa chỉ, tiện nghi (Homepage + Landing).
 * PLACEHOLDER (chưa có trong export): maxOccupants, propertyName, depositVnd, electricity/water,
 * serviceFees, propertyAmenities, description, rentalConditions, houseRules → thay bằng dữ liệu từ Figma "Detail Room".
 */
const PLACEHOLDER_DETAIL = {
  maxOccupants: 2,
  electricityPerKwhVnd: 3500,
  waterPerM3Vnd: 100000,
  serviceFees: [
    { id: 'sf-1', feeName: 'Phí dịch vụ', monthlyAmountVnd: 150000, isRequired: true },
    { id: 'sf-2', feeName: 'Giữ xe', monthlyAmountVnd: 100000, isRequired: false },
  ],
  propertyAmenities: [am('Wifi miễn phí'), am('Chỗ để xe'), am('Camera an ninh')],
  description: 'Phòng đã được xác minh thực tế và sẵn sàng vào ở ngay.',
  rentalConditions: ['Hợp đồng tối thiểu 6 tháng', 'Đặt cọc 1 tháng tiền phòng'],
  houseRules: 'Giữ yên tĩnh sau 22:00\nKhông hút thuốc trong phòng',
};

type Seed = Pick<Room, 'id' | 'name' | 'images' | 'address' | 'areaM2' | 'priceVnd' | 'roomAmenities' | 'collection'> & Partial<Room>;
const room = (s: Seed): Room => ({ roomCode: s.id.replace('r-', 'P.'), floor: 1, status: 'available', propertyName: 'Chưa cập nhật', depositVnd: s.priceVnd, ...PLACEHOLDER_DETAIL, ...s });

export const mockRooms: Room[] = [
  // ===== Homepage: "Phòng trọ đang còn trống" (6 phòng) =====
  room({ id: 'r-001', collection: 'home', name: 'Phòng Studio ban công thoáng mát', images: [asset('5d031.png')], areaM2: 28, priceVnd: 3800000,
    shortAddress: 'P. 25, Q. Bình Thạnh', address: { street: '', ward: 'P. 25', district: 'Q. Bình Thạnh', city: HCM },
    roomAmenities: [am('Máy lạnh', 'be8df.svg'), am('Giờ tự do', 'c40ff.svg'), am('Ban công', '9fce6.svg')] }),
  room({ id: 'r-002', collection: 'home', name: 'Phòng đơn full nội thất có gác lửng', images: [asset('955a8.png')], areaM2: 32, priceVnd: 4500000,
    shortAddress: 'P. Dịch Vọng Hậu, Q. Cầu Giấy', address: { street: '', ward: 'P. Dịch Vọng Hậu', district: 'Q. Cầu Giấy', city: 'Hà Nội' },
    roomAmenities: [am('Wifi tốc độ cao', '35cab.svg'), am('Máy giặt riêng', 'd17c8.svg')] }),
  room({ id: 'r-003', collection: 'home', name: 'Studio khép kín hẻm xe hơi yên tĩnh', images: [asset('56e1d.png')], areaM2: 35, priceVnd: 5200000,
    shortAddress: 'P. 12, Q. 10', address: { street: '285/12 CMT8', ward: 'P. 12', district: 'Quận 10', city: HCM }, propertyName: 'Khu trọ An Gia Building',
    roomAmenities: [am('Bếp từ riêng', 'b4270.svg'), am('Thang máy', 'cea3f.svg')] }),
  room({ id: 'r-004', collection: 'home', name: 'Phòng đơn khép kín gần làng đại học', images: [asset('955a8.png')], areaM2: 22, priceVnd: 3200000,
    shortAddress: 'P. Linh Trung, TP. Thủ Đức', address: { street: '', ward: 'P. Linh Trung', district: 'TP. Thủ Đức', city: HCM },
    roomAmenities: [am('Bảo vệ 24/7', '3c177.svg'), am('Hầm xe rộng', 'afb65.svg')] }),
  room({ id: 'r-005', collection: 'home', name: 'Căn hộ dịch vụ mini đầy đủ tiện nghi', images: [asset('a9e42.png')], areaM2: 30, priceVnd: 4100000,
    shortAddress: 'P. Ô Chợ Dừa, Q. Đống Đa', address: { street: '', ward: 'P. Ô Chợ Dừa', district: 'Q. Đống Đa', city: 'Hà Nội' },
    roomAmenities: [am('Có máy lạnh', 'be8df.svg'), am('Khóa vân tay', 'c40ff.svg')] }),
  room({ id: 'r-006', collection: 'home', name: 'Studio gác lửng đúc cửa sổ lớn đón nắng', images: [asset('25cb2.png')], areaM2: 31, priceVnd: 4800000,
    shortAddress: 'P. 15, Q. Tân Bình', address: { street: '', ward: 'P. 15', district: 'Q. Tân Bình', city: HCM },
    roomAmenities: [am('Máy nước nóng', '83719.svg'), am('Ban công riêng', '9fce6.svg')] }),

  // ===== Landing Page: "Khám phá phòng trọ phù hợp" (3 phòng) =====
  room({ id: 'r-101', collection: 'landing', name: 'Studio ban công ngập tràn ánh sáng', roomType: 'Studio ban công', images: [asset('d5bba.png')],
    areaM2: 28, priceVnd: 5800000, address: { street: '', ward: 'Phường Bến Nghé', district: 'Quận 1', city: HCM },
    roomAmenities: [am('Ban công riêng'), am('Máy lạnh'), am('Tủ lạnh'), am('Giờ tự do')] }),
  room({ id: 'r-102', collection: 'landing', name: 'Căn hộ dịch vụ gần ĐH Bách Khoa', roomType: 'Gác lửng cao', images: [asset('9c533.png')],
    areaM2: 24, priceVnd: 4500000, address: { street: '', ward: 'Phường 14', district: 'Quận 10', city: HCM },
    roomAmenities: [am('Gác lửng đúc'), am('Kệ bếp riêng'), am('Máy giặt chung'), am('Khóa vân tay')] }),
  room({ id: 'r-103', collection: 'landing', name: 'Phòng trọ khép kín yên tĩnh', roomType: 'Phòng khép kín', images: [asset('b230c.png')],
    areaM2: 20, priceVnd: 3200000, address: { street: '', ward: 'Phường Linh Trung', district: 'TP. Thủ Đức', city: HCM },
    roomAmenities: [am('Vệ sinh khép kín'), am('Wifi tốc độ cao'), am('Chỗ để xe trong nhà')] }),

  // ===== Dữ liệu kiểm thử (không có trong Figma): phòng đã giữ chỗ, vào bằng /rooms/r-900 =====
  room({ id: 'r-900', collection: 'home', name: 'Phòng đã giữ chỗ (dữ liệu kiểm thử)', images: [asset('25cb2.png')], areaM2: 26, priceVnd: 4000000, status: 'reserved',
    shortAddress: 'P. 7, Q. Bình Thạnh', address: { street: '', ward: 'P. 7', district: 'Q. Bình Thạnh', city: HCM }, roomAmenities: [am('Máy lạnh', 'be8df.svg')] }),
];
