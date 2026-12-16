import type { Amenity, Room, RoomContractCondition } from '../../../types/room';

const asset = (file: string) => `/assets/${file}`;
const am = (label: string, icon?: string): Amenity => ({ id: label, label, icon });
const HCM = 'TP. Hồ Chí Minh';

const STANDARD_PROPERTY_AMENITIES: Amenity[] = [
  am('Tủ lạnh riêng', 'be8df.svg'),
  am('Giường đệm & tủ áo', 'afb65.svg'),
  am('Bình nóng lạnh', '83719.svg'),
  am('Ban công riêng', '9fce6.svg'),
  am('Wifi tốc độ cao', '35cab.svg'),
  am('Khóa vân tay 2 lớp', 'c40ff.svg'),
  am('Thang máy hiện đại', 'cea3f.svg'),
  am('Hầm giữ xe rộng', '3c177.svg'),
];

function buildDefaultContractConditions(
  maxOccupants: number,
  depositMonths = 1,
): RoomContractCondition[] {
  return [
    {
      id: 'cond-deposit',
      label: 'TIỀN ĐẶT CỌC',
      value: `${depositMonths} tháng`,
      subValue: 'Hoàn 100% khi thanh lý hợp đồng',
      iconKey: 'deposit',
    },
    {
      id: 'cond-duration',
      label: 'THỜI HẠN HỢP ĐỒNG',
      value: 'Tối thiểu 6 tháng',
      subValue: 'Ký hợp đồng điện tử RentMate',
      iconKey: 'duration',
    },
    {
      id: 'cond-occupancy',
      label: 'QUY MÔ Ở',
      value: `Tối đa ${maxOccupants} người`,
      subValue: 'Đăng ký tối đa 2 xe máy',
      iconKey: 'occupancy',
    },
    {
      id: 'cond-pet',
      label: 'THÚ CƯNG',
      value: 'Mèo nhỏ',
      subValue: 'Giữ vệ sinh chung & không ồn',
      iconKey: 'pet',
    },
    {
      id: 'cond-hours',
      label: 'GIỜ GIẤC RA VÀO',
      value: 'Tự do 24/7 (Không chung chủ)',
      subValue: 'Khóa vân tay 2 lớp riêng, có khu lễ tân tiếp khách',
      iconKey: 'hours',
      fullWidth: true,
    },
  ];
}

const DEFAULT_GALLERY_EXTRAS = [
  asset('955a8.png'),
  asset('56e1d.png'),
  asset('25cb2.png'),
];

const PLACEHOLDER_DETAIL = {
  maxOccupants: 2,
  roomType: 'Studio khép kín',
  furnitureLabel: 'Full cao cấp',
  floorLabel: 'Tầng 3 (Thang máy)',
  nearbyLandmark: 'Gần trung tâm & tuyến xe buýt',
  isVerifiedOwner: true,
  totalImagesCount: 12,
  electricityPerKwhVnd: 3800,
  waterPerM3Vnd: 25000,
  serviceFees: [
    { id: 'sf-1', feeName: 'Phí dịch vụ & Quản lý chung', monthlyAmountVnd: 150000, isRequired: true },
  ],
  parkingFeeLabel: 'Miễn phí 1 xe',
  parkingFeeSubLabel: 'Xe thứ 2: 100.000 đ',
  billingNote:
    'Lưu ý minh bạch: Chi phí thực tế mỗi tháng sẽ được cộng dồn dựa trên chỉ số công tơ điện và đồng hồ nước thực tế. Chủ trọ xuất hóa đơn trực tiếp qua RentMate vào ngày 28 hàng tháng.',
  moveInTimeLabel: 'Chuyển vào ngay',
  contractDurationLabel: 'Ký điện tử từ 6 - 12 tháng',
  paymentCycleLabel: 'Đầu mỗi tháng (1 - 5 hàng tháng)',
  propertyAmenities: STANDARD_PROPERTY_AMENITIES,
  description:
    'Phòng studio tọa lạc tại tầng 3 tòa nhà quản lý chuyên nghiệp, sở hữu ban công kính riêng đón nắng gió tự nhiên cả ngày, không gian sống trong lành, cách âm tốt. Hẻm xe hơi rộng rãi, an ninh yên tĩnh, thuận tiện di chuyển tới trường đại học và khu văn phòng.',
  rentalConditions: [
    'Đặt cọc 1 tháng tiền phòng (hoàn 100% khi thanh lý hợp đồng)',
    'Hợp đồng tối thiểu 6 tháng, ký điện tử qua RentMate',
    'Ở tối đa 2 người, đăng ký tối đa 2 xe máy',
    'Giờ giấc ra vào tự do 24/7, không chung chủ',
  ],
  houseRules: 'Giữ yên tĩnh sau 22:00\nKhông hút thuốc trong phòng',
  landlordSummary: {
    id: 'owner-an',
    name: 'Nguyễn Văn An',
    roleLabel: 'Chủ nhà',
    responseTimeLabel: 'Phản hồi dưới 30 phút',
    verificationLabel: 'Đã xác minh CCCD & Sổ đỏ',
  },
};

type Seed = Pick<
  Room,
  'id' | 'name' | 'images' | 'address' | 'areaM2' | 'priceVnd' | 'roomAmenities' | 'collection'
> &
  Partial<Room>;

function room(s: Seed): Room {
  const maxOccupants = s.maxOccupants ?? PLACEHOLDER_DETAIL.maxOccupants;
  const images =
    s.images.length >= 4
      ? s.images
      : [...s.images, ...DEFAULT_GALLERY_EXTRAS.filter((img) => !s.images.includes(img))].slice(0, 4);
  const fullAddress =
    [s.address.street, s.address.ward, s.address.district, s.address.city]
      .filter(Boolean)
      .join(', ') || s.shortAddress || '';

  return {
    roomCode: s.roomCode ?? s.id.replace('r-', 'RM-').toUpperCase(),
    floor: s.floor ?? 3,
    status: 'available',
    propertyId: s.propertyId ?? 'b-001',
    propertyName: s.propertyName ?? 'Khu trọ An Gia Building',
    depositVnd: s.priceVnd,
    ...PLACEHOLDER_DETAIL,
    ...s,
    images,
    contractConditionCards:
      s.contractConditionCards ?? buildDefaultContractConditions(maxOccupants),
    buildingSummary: s.buildingSummary ?? {
      id: s.propertyId ?? 'b-001',
      name: s.propertyName ?? 'Khu trọ An Gia Building',
      address: fullAddress,
      district: s.address.district,
      image: asset('0ad3e.png'),
      floorsLabel: '4 tầng • 16 phòng',
      availableLabel: '3 phòng còn trống',
      safetyNote: 'Tòa nhà đạt chuẩn an toàn PCCC 2024',
    },
  };
}

export const mockRooms: Room[] = [
  // ===== Homepage: "Phòng trọ đang còn trống" (6 phòng) =====
  room({
    id: 'r-001',
    roomCode: 'AG-302',
    collection: 'home',
    name: 'Phòng Studio ban công thoáng mát',
    images: [asset('5d031.png'), asset('955a8.png'), asset('56e1d.png'), asset('25cb2.png')],
    areaM2: 28,
    priceVnd: 3800000,
    shortAddress: 'P. 25, Q. Bình Thạnh',
    nearbyLandmark: 'Gần ngã tư Hàng Xanh & ĐH HUTECH',
    address: {
      street: '48/12 Điện Biên Phủ',
      ward: 'Phường 25',
      district: 'Q. Bình Thạnh',
      city: HCM,
    },
    propertyId: 'b-002',
    propertyName: 'Nhà trọ Cây Điệp',
    roomAmenities: [
      am('Máy lạnh Inverter', 'be8df.svg'),
      am('Giờ tự do', 'c40ff.svg'),
      am('Ban công riêng', '9fce6.svg'),
    ],
    buildingSummary: {
      id: 'b-002',
      name: 'Nhà trọ Cây Điệp',
      address: '48 Hoàng Hoa Thám, Phường 7, Q. Bình Thạnh, TP.HCM',
      district: 'Q. Bình Thạnh',
      image: asset('0ad3e.png'),
      floorsLabel: '4 tầng • 14 phòng',
      availableLabel: '2 phòng còn trống',
      safetyNote: 'Tòa nhà đạt chuẩn an toàn PCCC 2024',
    },
  }),
  room({
    id: 'r-002',
    roomCode: 'CG-204',
    collection: 'home',
    name: 'Phòng đơn full nội thất có gác lửng',
    images: [asset('955a8.png'), asset('5d031.png'), asset('a9e42.png'), asset('25cb2.png')],
    areaM2: 32,
    priceVnd: 4500000,
    roomType: 'Gác lửng cao cấp',
    shortAddress: 'P. Dịch Vọng Hậu, Q. Cầu Giấy',
    nearbyLandmark: 'Cách ĐH Quốc Gia Hà Nội 400m',
    address: {
      street: '18 Trần Thái Tông',
      ward: 'P. Dịch Vọng Hậu',
      district: 'Q. Cầu Giấy',
      city: 'Hà Nội',
    },
    propertyName: 'Tòa nhà Cầu Giấy Residence',
    roomAmenities: [am('Wifi tốc độ cao', '35cab.svg'), am('Máy giặt riêng', 'd17c8.svg')],
  }),
  room({
    id: 'r-003',
    roomCode: 'AG-302',
    collection: 'home',
    name: 'Studio khép kín hẻm xe hơi yên tĩnh',
    images: [asset('56e1d.png'), asset('5d031.png'), asset('955a8.png'), asset('25cb2.png')],
    areaM2: 35,
    priceVnd: 5200000,
    roomType: 'Studio khép kín',
    shortAddress: 'P. 12, Q. 10',
    nearbyLandmark: 'Gần ngã 6 Dân Chủ & Ga Sài Gòn',
    address: {
      street: '285/12 CMT8',
      ward: 'Phường 12',
      district: 'Quận 10',
      city: HCM,
    },
    propertyId: 'b-001',
    propertyName: 'Khu trọ An Gia Building',
    roomAmenities: [am('Bếp từ riêng', 'b4270.svg'), am('Thang máy', 'cea3f.svg')],
    buildingSummary: {
      id: 'b-001',
      name: 'Khu trọ An Gia Building',
      address: '285/12 CMT8, Phường 12, Quận 10, TP.HCM',
      district: 'Quận 10',
      image: asset('0ad3e.png'),
      floorsLabel: '4 tầng • 16 phòng',
      availableLabel: '3 phòng còn trống',
      safetyNote: 'Tòa nhà đạt chuẩn an toàn PCCC 2024',
    },
  }),
  room({
    id: 'r-004',
    roomCode: 'TD-105',
    collection: 'home',
    name: 'Phòng đơn khép kín gần làng đại học',
    images: [asset('955a8.png'), asset('b230c.png'), asset('5d031.png'), asset('56e1d.png')],
    areaM2: 22,
    priceVnd: 3200000,
    roomType: 'Phòng khép kín',
    furnitureLabel: 'Cơ bản đầy đủ',
    floor: 2,
    floorLabel: 'Tầng 2 (Thang bộ)',
    shortAddress: 'P. Linh Trung, TP. Thủ Đức',
    nearbyLandmark: 'Cách Làng ĐHQG & UIT 5 phút',
    address: {
      street: '120 Hoàng Diệu 2',
      ward: 'P. Linh Trung',
      district: 'TP. Thủ Đức',
      city: HCM,
    },
    propertyName: 'Khu trọ Linh Trung Campus',
    roomAmenities: [am('Bảo vệ 24/7', '3c177.svg'), am('Hầm xe rộng', 'afb65.svg')],
  }),
  room({
    id: 'r-005',
    roomCode: 'DD-401',
    collection: 'home',
    name: 'Căn hộ dịch vụ mini đầy đủ tiện nghi',
    images: [asset('a9e42.png'), asset('5d031.png'), asset('955a8.png'), asset('56e1d.png')],
    areaM2: 30,
    priceVnd: 4100000,
    roomType: 'Căn hộ mini',
    shortAddress: 'P. Ô Chợ Dừa, Q. Đống Đa',
    nearbyLandmark: 'Gần hồ Hoàng Cầu & ga Cát Linh',
    address: {
      street: '64 Hoàng Cầu',
      ward: 'P. Ô Chợ Dừa',
      district: 'Q. Đống Đa',
      city: 'Hà Nội',
    },
    propertyName: 'Tòa nhà Hoàng Cầu',
    roomAmenities: [am('Có máy lạnh', 'be8df.svg'), am('Khóa vân tay', 'c40ff.svg')],
  }),
  room({
    id: 'r-006',
    roomCode: 'TB-306',
    collection: 'home',
    name: 'Studio gác lửng đúc cửa sổ lớn đón nắng',
    images: [asset('25cb2.png'), asset('5d031.png'), asset('955a8.png'), asset('a9e42.png')],
    areaM2: 31,
    priceVnd: 4800000,
    roomType: 'Studio gác lửng',
    shortAddress: 'P. 15, Q. Tân Bình',
    nearbyLandmark: 'Gần Cộng Hòa & Etown',
    address: {
      street: '285/4 Điện Biên Phủ',
      ward: 'P. 15',
      district: 'Q. Tân Bình',
      city: HCM,
    },
    propertyId: 'b-003',
    propertyName: 'Tòa nhà Mini Hẻm 285 Điện Biên Phủ',
    roomAmenities: [am('Máy nước nóng', '83719.svg'), am('Ban công riêng', '9fce6.svg')],
    buildingSummary: {
      id: 'b-003',
      name: 'Tòa nhà Mini Hẻm 285 Điện Biên Phủ',
      address: '285/4 Điện Biên Phủ, Phường 15, Q. Bình Thạnh, TP.HCM',
      district: 'Q. Bình Thạnh',
      image: asset('1128b.png'),
      floorsLabel: '5 tầng • 20 phòng',
      availableLabel: '4 phòng còn trống',
      safetyNote: 'Tòa nhà đạt chuẩn an toàn PCCC 2024',
    },
  }),

  // ===== Landing Page: "Khám phá phòng trọ phù hợp" (3 phòng) =====
  room({
    id: 'r-101',
    roomCode: 'BN-501',
    collection: 'landing',
    name: 'Studio ban công ngập tràn ánh sáng',
    roomType: 'Studio ban công',
    images: [asset('d5bba.png'), asset('5d031.png'), asset('955a8.png'), asset('25cb2.png')],
    areaM2: 28,
    priceVnd: 5800000,
    address: { street: '45 Nguyễn Đình Chiểu', ward: 'Phường Bến Nghé', district: 'Quận 1', city: HCM },
    propertyName: 'Bến Nghé Studio House',
    roomAmenities: [am('Ban công riêng', '9fce6.svg'), am('Máy lạnh', 'be8df.svg'), am('Tủ lạnh', '35cab.svg'), am('Giờ tự do', 'c40ff.svg')],
  }),
  room({
    id: 'r-102',
    roomCode: 'Q10-208',
    collection: 'landing',
    name: 'Căn hộ dịch vụ gần ĐH Bách Khoa',
    roomType: 'Gác lửng cao',
    images: [asset('9c533.png'), asset('56e1d.png'), asset('955a8.png'), asset('a9e42.png')],
    areaM2: 24,
    priceVnd: 4500000,
    address: { street: '285/12 CMT8', ward: 'Phường 14', district: 'Quận 10', city: HCM },
    propertyId: 'b-001',
    propertyName: 'Khu trọ An Gia Building',
    roomAmenities: [am('Gác lửng đúc', 'cea3f.svg'), am('Kệ bếp riêng', 'b4270.svg'), am('Máy giặt chung', 'd17c8.svg'), am('Khóa vân tay', 'c40ff.svg')],
  }),
  room({
    id: 'r-103',
    roomCode: 'LT-102',
    collection: 'landing',
    name: 'Phòng trọ khép kín yên tĩnh',
    roomType: 'Phòng khép kín',
    images: [asset('b230c.png'), asset('5d031.png'), asset('955a8.png'), asset('25cb2.png')],
    areaM2: 20,
    priceVnd: 3200000,
    address: { street: '12 Đường số 8', ward: 'Phường Linh Trung', district: 'TP. Thủ Đức', city: HCM },
    propertyName: 'Linh Trung Smart Home',
    roomAmenities: [am('Vệ sinh khép kín', '83719.svg'), am('Wifi tốc độ cao', '35cab.svg'), am('Chỗ để xe trong nhà', 'afb65.svg')],
  }),

  // ===== Dữ liệu kiểm thử (không có trong Figma): phòng đã giữ chỗ, vào bằng /rooms/r-900 =====
  room({
    id: 'r-900',
    roomCode: 'BT-900',
    collection: 'home',
    name: 'Phòng đã giữ chỗ (dữ liệu kiểm thử)',
    images: [asset('25cb2.png'), asset('5d031.png'), asset('955a8.png'), asset('56e1d.png')],
    areaM2: 26,
    priceVnd: 4000000,
    status: 'reserved',
    shortAddress: 'P. 7, Q. Bình Thạnh',
    address: { street: '48 Hoàng Hoa Thám', ward: 'P. 7', district: 'Q. Bình Thạnh', city: HCM },
    propertyId: 'b-002',
    propertyName: 'Nhà trọ Cây Điệp',
    roomAmenities: [am('Máy lạnh', 'be8df.svg')],
  }),
];
