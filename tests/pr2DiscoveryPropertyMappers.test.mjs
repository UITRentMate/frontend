import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  buildAmenitiesParams,
  validateAmenityScope,
} = await import('../src/features/amenities/utils/validation.ts');
const {
  FALLBACK_ROOM_IMAGE,
  groupBuildingsFromRoomCards,
  mapPublicPropertyDetailToBuilding,
  mapPublicRoomDetailDtoToRoom,
  mapRoomCardDtoToRoom,
} = await import('../src/features/rooms/utils/discoveryMappers.ts');
const {
  buildAddressString,
  exportManagedRoomsToCsv,
  fetchAllPages,
  mapPropertyCardToManagedProperty,
  mapRoomItemToManagedRoom,
  parseAddressParts,
  validateLivePropertyForm,
  validateLiveRoomForm,
  validateLiveRoomPricingForm,
} = await import('../src/features/properties/utils/propertyManagementMappers.ts');
const { filterManagedRooms } = await import('../src/features/rooms/utils/roomManagement.ts');
const { ENDPOINTS } = await import('../src/api/endpoints.ts');

const PROP_ID = '550e8400-e29b-41d4-a716-446655440010';
const ROOM_ID_1 = '550e8400-e29b-41d4-a716-446655440011';
const ROOM_ID_2 = '550e8400-e29b-41d4-a716-446655440012';
const AMENITY_ID_1 = '550e8400-e29b-41d4-a716-446655440021';
const AMENITY_ID_2 = '550e8400-e29b-41d4-a716-446655440022';

test('amenities validation accepts omitted or valid scopes and rejects invalid scopes', () => {
  assert.equal(validateAmenityScope(undefined), undefined);
  assert.equal(validateAmenityScope('PROPERTY'), 'PROPERTY');
  assert.equal(validateAmenityScope('ROOM'), 'ROOM');
  assert.equal(validateAmenityScope('BOTH'), 'BOTH');
  assert.throws(() => validateAmenityScope('room'));
  assert.deepEqual(buildAmenitiesParams(undefined), undefined);
  assert.deepEqual(buildAmenitiesParams('ROOM'), { scope: 'ROOM' });
});

test('mapRoomCardDtoToRoom maps live DTO with null coverImageUrl fallback', () => {
  const mapped = mapRoomCardDtoToRoom({
    roomId: ROOM_ID_1,
    roomCode: 'P.101',
    title: 'Phòng P.101 - Nhà Trọ Xanh',
    monthlyRent: 3200000,
    areaM2: 24,
    maxOccupants: 2,
    occupancyStatus: 'VACANT',
    coverImageUrl: null,
    address: '12 Đường 1, Phường Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh',
    propertyId: PROP_ID,
    propertyName: 'Nhà Trọ Xanh',
    amenities: ['Wifi', 'Máy lạnh'],
  });

  assert.equal(mapped.id, ROOM_ID_1);
  assert.equal(mapped.roomCode, 'P.101');
  assert.equal(mapped.priceVnd, 3200000);
  assert.equal(mapped.status, 'available');
  assert.equal(mapped.images[0], FALLBACK_ROOM_IMAGE);
  assert.equal(mapped.propertyId, PROP_ID);
  assert.equal(mapped.propertyName, 'Nhà Trọ Xanh');
  assert.equal(mapped.address.district, 'TP. Thủ Đức');
  assert.equal(mapped.address.city, 'TP. Hồ Chí Minh');
  assert.deepEqual(
    mapped.roomAmenities.map((item) => item.label),
    ['Wifi', 'Máy lạnh'],
  );
});

test('mapPublicRoomDetailDtoToRoom sorts images, maps amenities, fees, houseRules, and verification', () => {
  const mapped = mapPublicRoomDetailDtoToRoom({
    roomId: ROOM_ID_1,
    roomCode: 'P.201',
    title: 'Phòng P.201 Ban Công',
    description: 'Phòng sạch thoáng',
    areaM2: 28,
    maxOccupants: 3,
    floor: 2,
    occupancyStatus: 'VACANT',
    createdAt: '2026-12-01T00:00:00.000Z',
    pricing: {
      monthlyRent: 3800000,
      depositRequired: 3800000,
      electricityRate: 3500,
      waterRate: 18000,
    },
    images: [
      { id: 'img-2', imageUrl: 'https://res.cloudinary.com/demo/2.jpg', sortOrder: 2 },
      { id: 'img-1', imageUrl: 'https://res.cloudinary.com/demo/1.jpg', sortOrder: 1 },
    ],
    amenities: {
      roomAmenities: [{ id: AMENITY_ID_1, name: 'Máy lạnh' }],
      propertyAmenities: [{ id: AMENITY_ID_2, name: 'Thang máy' }],
    },
    serviceFees: [{ id: 'fee-1', feeName: 'Wifi', monthlyAmount: 100000, isRequired: true }],
    property: {
      id: PROP_ID,
      name: 'Khu Trọ An Bình',
      address: '10 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh',
      houseRules: 'Không hút thuốc\nGiữ yên tĩnh sau 22h',
      coverImageUrl: 'https://res.cloudinary.com/demo/cover.jpg',
      summary: { totalRooms: 10, vacantRooms: 3 },
    },
    landlord: {
      id: '550e8400-e29b-41d4-a716-446655440099',
      fullName: 'Nguyễn Văn A',
      isVerified: true,
    },
  });

  assert.deepEqual(mapped.images, [
    'https://res.cloudinary.com/demo/1.jpg',
    'https://res.cloudinary.com/demo/2.jpg',
  ]);
  assert.equal(mapped.depositVnd, 3800000);
  assert.equal(mapped.electricityPerKwhVnd, 3500);
  assert.equal(mapped.waterPerM3Vnd, 18000);
  assert.equal(mapped.isVerifiedOwner, true);
  assert.equal(mapped.houseRules, 'Không hút thuốc\nGiữ yên tĩnh sau 22h');
  assert.equal(mapped.serviceFees[0].feeName, 'Wifi');
  assert.equal(mapped.serviceFees[0].monthlyAmountVnd, 100000);
  assert.equal(mapped.buildingSummary?.availableLabel, 'Còn 3/10 phòng trống');
  assert.equal(mapped.roomAmenities[0].id, AMENITY_ID_1);
  assert.equal(mapped.propertyAmenities[0].id, AMENITY_ID_2);
});

test('groupBuildingsFromRoomCards groups by propertyId and mapPublicPropertyDetailToBuilding maps totals', () => {
  const buildings = groupBuildingsFromRoomCards([
    {
      roomId: ROOM_ID_1,
      roomCode: 'A1',
      title: 'A1',
      monthlyRent: 3000000,
      areaM2: 20,
      maxOccupants: 2,
      occupancyStatus: 'VACANT',
      coverImageUrl: null,
      address: '1 A, Phường B, TP. Thủ Đức, TP. Hồ Chí Minh',
      propertyId: PROP_ID,
      propertyName: 'Tòa A',
      amenities: [],
    },
    {
      roomId: ROOM_ID_2,
      roomCode: 'A2',
      title: 'A2',
      monthlyRent: 3200000,
      areaM2: 22,
      maxOccupants: 2,
      occupancyStatus: 'VACANT',
      coverImageUrl: 'https://res.cloudinary.com/demo/a2.jpg',
      address: '1 A, Phường B, TP. Thủ Đức, TP. Hồ Chí Minh',
      propertyId: PROP_ID,
      propertyName: 'Tòa A',
      amenities: [],
    },
  ]);

  assert.equal(buildings.length, 1);
  assert.equal(buildings[0].id, PROP_ID);
  assert.equal(buildings[0].availableRooms, 2);
  assert.equal(buildings[0].image, 'https://res.cloudinary.com/demo/a2.jpg');

  const detailBuilding = mapPublicPropertyDetailToBuilding({
    id: PROP_ID,
    name: 'Tòa A',
    address: '1 A, Phường B, TP. Thủ Đức, TP. Hồ Chí Minh',
    houseRules: 'Không ồn',
    coverImageUrl: null,
    landlord: { id: 'll-1', fullName: 'Chủ trọ A' },
    amenities: [{ id: AMENITY_ID_2, name: 'Camera 24/7', scope: 'PROPERTY' }],
    rooms: [],
    totalVacantRooms: 4,
  });
  assert.equal(detailBuilding.availableRooms, 4);
  assert.equal(detailBuilding.image, FALLBACK_ROOM_IMAGE);
});

test('propertyManagementMappers round-trip address, statuses, amenities, images, CSV neutralization, and pagination', async () => {
  const parts = {
    street: '123 Đường Số 5',
    ward: 'Phường Linh Trung',
    district: 'TP. Thủ Đức',
    city: 'TP. Hồ Chí Minh',
  };
  const joined = buildAddressString(parts);
  assert.equal(joined, '123 Đường Số 5, Phường Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh');
  assert.deepEqual(parseAddressParts(joined), parts);

  const prop = mapPropertyCardToManagedProperty(
    {
      id: PROP_ID,
      name: 'Khu Trọ B',
      address: joined,
      houseRules: 'Đóng cổng 23h',
      coverImageUrl: 'https://res.cloudinary.com/demo/prop.jpg',
      status: 'ARCHIVED',
      stats: { totalRooms: 5, vacantRooms: 5, occupiedRooms: 0, maintenanceRooms: 0 },
      amenities: [{ id: AMENITY_ID_2, name: 'Thang máy', scope: 'PROPERTY' }],
      createdAt: '2026-12-01T00:00:00.000Z',
    },
  );
  assert.equal(prop.isArchived, true);
  assert.equal(prop.backendStatus, 'ARCHIVED');
  assert.equal(prop.coverImageUrl, 'https://res.cloudinary.com/demo/prop.jpg');
  assert.deepEqual(prop.amenityIds, [AMENITY_ID_2]);
  assert.equal(prop.houseRules, 'Đóng cổng 23h');

  const room = mapRoomItemToManagedRoom(
    {
      id: ROOM_ID_1,
      propertyId: PROP_ID,
      roomCode: 'P.102',
      floor: 0,
      areaM2: 20,
      maxOccupants: 2,
      monthlyRent: 3000000,
      depositRequired: 3000000,
      occupancyStatus: 'HELD',
      visibilityStatus: 'HIDDEN',
      isArchived: false,
      coverImageUrl: 'https://res.cloudinary.com/demo/r.jpg',
      totalImages: 2,
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: ROOM_ID_1,
      propertyId: PROP_ID,
      roomCode: 'P.102',
      floor: 0,
      areaM2: 20,
      maxOccupants: 2,
      monthlyRent: 3000000,
      depositRequired: 3000000,
      electricityRate: 3500,
      waterRate: 20000,
      occupancyStatus: 'HELD',
      visibilityStatus: 'HIDDEN',
      isArchived: false,
      amenities: [{ id: AMENITY_ID_1, name: 'Máy lạnh', scope: 'ROOM' }],
      serviceFees: [{ id: 'f1', feeName: 'Rác', monthlyAmount: 30000, isRequired: true }],
      images: [
        { id: 'i2', imageUrl: 'https://res.cloudinary.com/demo/i2.jpg', sortOrder: 2 },
        { id: 'i1', imageUrl: 'https://res.cloudinary.com/demo/i1.jpg', sortOrder: 1 },
      ],
      createdAt: '2026-12-01T00:00:00.000Z',
    },
  );
  assert.equal(room.status, 'reserved');
  assert.equal(room.isPublished, false);
  assert.equal(room.floor, 0);
  assert.deepEqual(room.amenityIds, [AMENITY_ID_1]);
  assert.equal(room.images?.[0].id, 'i1');
  assert.equal(room.serviceFees?.[0].name, 'Rác');

  const csv = exportManagedRoomsToCsv([
    { ...room, code: '=CMD|calc', guestName: '@evil' },
  ]);
  assert.match(csv, /"'=CMD\|calc"/);
  assert.match(csv, /"'@evil"/);

  const requestedPageSizes = [];
  const all = await fetchAllPages(async (page, pageSize) => {
    requestedPageSizes.push({ page, pageSize });
    return {
      items: [`item-${page}`],
      page,
      pageSize,
      totalItems: 2,
      totalPages: 2,
    };
  }, 100);
  assert.deepEqual(all, ['item-1', 'item-2']);
  assert.deepEqual(requestedPageSizes, [
    { page: 1, pageSize: 50 },
    { page: 2, pageSize: 50 },
  ]);
});

test('validateLivePropertyForm, validateLiveRoomForm, validateLiveRoomPricingForm, and null-floor filtering behave strictly', () => {
  assert.equal(ENDPOINTS.AMENITIES.LIST, '/amenities');
  assert.equal(
    ENDPOINTS.LANDLORD_PROPERTIES.UNARCHIVE(PROP_ID),
    `/landlord/properties/${PROP_ID}/unarchive`,
  );

  assert.deepEqual(
    validateLivePropertyForm({
      name: 'Khu Trọ Mới',
      city: 'TP. Hồ Chí Minh',
      district: 'TP. Thủ Đức',
      ward: 'Phường Linh Trung',
      street: '10 Đường Số 2',
      houseRules: 'Giữ trật tự',
    }),
    {},
  );
  assert.ok(
    validateLivePropertyForm({
      name: ' ',
      city: 'HCM',
      district: 'Q1',
      ward: 'P1',
      street: '1 A',
      houseRules: 'x'.repeat(2001),
    }).houseRules,
  );
  assert.ok(
    validateLivePropertyForm({
      name: 'A',
      city: 'HCM',
      district: 'Q1',
      ward: 'P1',
      street: 's'.repeat(500),
    }).street,
  );

  const existingRooms = [
    mapRoomItemToManagedRoom(
      {
        id: ROOM_ID_1,
        propertyId: PROP_ID,
        roomCode: 'P.101',
        floor: null,
        areaM2: 20,
        maxOccupants: 2,
        monthlyRent: 0,
        depositRequired: 0,
        occupancyStatus: 'VACANT',
        visibilityStatus: 'HIDDEN',
        isArchived: false,
        coverImageUrl: null,
        totalImages: 0,
        createdAt: '2026-12-01T00:00:00.000Z',
      },
      {
        id: ROOM_ID_1,
        propertyId: PROP_ID,
        roomCode: 'P.101',
        floor: null,
        areaM2: 20,
        maxOccupants: 2,
        monthlyRent: 0,
        depositRequired: 0,
        electricityRate: 0,
        waterRate: 0,
        occupancyStatus: 'VACANT',
        visibilityStatus: 'HIDDEN',
        isArchived: false,
        amenities: [],
        serviceFees: [],
        images: [],
        createdAt: '2026-12-01T00:00:00.000Z',
      },
    ),
  ];

  // floor: null must NOT match filter floor=0 (tầng trệt)
  assert.equal(existingRooms[0].floorRaw, null);
  assert.deepEqual(existingRooms[0].serviceFees, []);
  assert.equal(filterManagedRooms(existingRooms, '', 'all', '0').length, 0);
  assert.equal(filterManagedRooms(existingRooms, '', 'all', 'all').length, 1);

  assert.deepEqual(
    validateLiveRoomForm(
      {
        code: 'P.102',
        floor: '',
        area: '25',
        capacity: '2',
        monthlyRent: '0',
        depositRequired: '0',
        electricityRate: '0',
        waterRate: '0',
      },
      existingRooms,
      PROP_ID,
    ),
    {},
  );
  assert.ok(
    validateLiveRoomForm(
      {
        code: ' p.101 ',
        floor: '-1',
        area: '0',
        capacity: '1.5',
        monthlyRent: '-1',
        depositRequired: '',
        electricityRate: '-1',
        waterRate: 'abc',
      },
      existingRooms,
      PROP_ID,
    ).code,
  );

  // Live pricing allows >= 0 rates (matching BE contract)
  assert.deepEqual(
    validateLiveRoomPricingForm({
      monthlyRent: '0',
      depositAmount: '0',
      electricityRate: '0',
      waterRate: '0',
      serviceFees: [],
    }),
    {},
  );
  assert.ok(
    validateLiveRoomPricingForm({
      monthlyRent: '-1',
      depositAmount: '0',
      electricityRate: '0',
      waterRate: '0',
      serviceFees: [{ name: '', amount: -10, enabled: true }],
    }).serviceFees,
  );
});

test('parseAddressParts, CSV edge cases, and fetchAllPages empty/min pageSize bounds', async () => {
  assert.deepEqual(parseAddressParts('12 Đường A'), {
    street: '12 Đường A',
    ward: '',
    district: '',
    city: '',
  });
  assert.deepEqual(parseAddressParts('12 Đường A, Quận 1'), {
    street: '12 Đường A',
    ward: '',
    district: 'Quận 1',
    city: '',
  });
  assert.deepEqual(parseAddressParts('12 Đường A, Quận 1, TP.HCM'), {
    street: '12 Đường A',
    ward: '',
    district: 'Quận 1',
    city: 'TP.HCM',
  });
  assert.deepEqual(parseAddressParts('Số 1, Hẻm 2, Phường 3, Quận 4, TP.HCM'), {
    street: 'Số 1, Hẻm 2',
    ward: 'Phường 3',
    district: 'Quận 4',
    city: 'TP.HCM',
  });

  const csv = exportManagedRoomsToCsv([
    {
      id: ROOM_ID_1,
      propertyId: PROP_ID,
      code: '+1+1 "quote"',
      floor: 0,
      floorRaw: null,
      status: 'vacant',
      area: 20,
      capacity: 2,
      amenities: [],
      monthlyRent: 3000000,
      isPublished: false,
      guestName: '-neg',
    },
    {
      id: ROOM_ID_2,
      propertyId: PROP_ID,
      code: '\ttab',
      floor: 0,
      floorRaw: 0,
      status: 'vacant',
      area: 20,
      capacity: 2,
      amenities: [],
      monthlyRent: 3000000,
      isPublished: true,
      guestName: '\rcr',
    },
  ]);
  assert.match(csv, /"'\+1\+1 ""quote"""/);
  assert.match(csv, /"'-neg"/);
  assert.match(csv, /"'\ttab"/);
  assert.match(csv, /"'\rcr"/);
  assert.match(csv, /"''?.*",""/);

  const calls = [];
  const empty = await fetchAllPages(async (page, pageSize) => {
    calls.push({ page, pageSize });
    return { items: [], page, pageSize, totalItems: 0, totalPages: 0 };
  }, 0);
  assert.deepEqual(empty, []);
  assert.deepEqual(calls, [{ page: 1, pageSize: 1 }]);
});
