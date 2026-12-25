// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  buildRoomSearchQueryParams,
  isValidUuidV4,
  validateRoomId,
} = await import('../src/features/room-discovery/utils/searchQuery.ts');
const { publicRoomDiscoveryKeys } = await import(
  '../src/features/room-discovery/hooks/roomDiscoveryKeys.ts'
);
const {
  buildLandlordPropertiesParams,
  validatePropertyPayload,
} = await import('../src/features/landlord-properties/utils/validation.ts');
const { landlordPropertyKeys, publicPropertyKeys } = await import(
  '../src/features/landlord-properties/hooks/landlordPropertyKeys.ts'
);
const {
  buildLandlordRoomsParams,
  validateOperationalStatusTransition,
  validateRoomPayload,
} = await import('../src/features/landlord-rooms/utils/validation.ts');
const { landlordRoomKeys } = await import(
  '../src/features/landlord-rooms/hooks/landlordRoomKeys.ts'
);
const {
  isBatchUploadResponse,
  validateMediaImageFile,
  validateRoomImageBatch,
} = await import('../src/features/media-uploads/utils/validation.ts');

const VALID_UUID_1 = '7b8f9e61-3d2a-4a5b-b1c2-d3e4f5a6b7c8';
const VALID_UUID_2 = 'e1a2b3c4-d5e6-4f7a-8b9c-0d1e2f3a4b5c';
const INVALID_UUID = 'not-a-uuid-v4';

test('Endpoints match backend OpenAPI specs for discovery, properties, rooms, and media uploads', () => {
  // room-discovery.yaml
  assert.equal(ENDPOINTS.ROOM_DISCOVERY.SEARCH, '/rooms/search');
  assert.equal(ENDPOINTS.ROOM_DISCOVERY.DETAIL(VALID_UUID_1), `/rooms/${VALID_UUID_1}`);

  // property-management.yaml
  assert.equal(ENDPOINTS.LANDLORD_PROPERTIES.LIST, '/landlord/properties');
  assert.equal(ENDPOINTS.LANDLORD_PROPERTIES.CREATE, '/landlord/properties');
  assert.equal(
    ENDPOINTS.LANDLORD_PROPERTIES.DETAIL(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_PROPERTIES.UPDATE(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_PROPERTIES.ARCHIVE(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}/archive`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_PROPERTIES.PUBLIC_DETAIL(VALID_UUID_1),
    `/properties/${VALID_UUID_1}`,
  );

  // room-management.yaml
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.LIST_BY_PROPERTY(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}/rooms`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.CREATE(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}/rooms`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.DETAIL(VALID_UUID_2),
    `/landlord/rooms/${VALID_UUID_2}`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.UPDATE(VALID_UUID_2),
    `/landlord/rooms/${VALID_UUID_2}`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.OPERATIONAL_STATUS(VALID_UUID_2),
    `/landlord/rooms/${VALID_UUID_2}/operational-status`,
  );
  assert.equal(
    ENDPOINTS.LANDLORD_ROOMS.VISIBILITY(VALID_UUID_2),
    `/landlord/rooms/${VALID_UUID_2}/visibility`,
  );

  // media-uploads.yaml
  assert.equal(
    ENDPOINTS.MEDIA_UPLOADS.PROPERTY_COVER_IMAGE(VALID_UUID_1),
    `/landlord/properties/${VALID_UUID_1}/cover-image`,
  );
  assert.equal(
    ENDPOINTS.MEDIA_UPLOADS.ROOM_IMAGES(VALID_UUID_2),
    `/landlord/rooms/${VALID_UUID_2}/images`,
  );
  assert.equal(
    ENDPOINTS.MEDIA_UPLOADS.DELETE_ROOM_IMAGE(VALID_UUID_2, VALID_UUID_1),
    `/landlord/rooms/${VALID_UUID_2}/images/${VALID_UUID_1}`,
  );

  // Existing FE-03 / FE-06 endpoints stay intact
  assert.equal(ENDPOINTS.DISCOVERY.AVAILABLE_ROOMS, '/discovery/rooms');
  assert.equal(ENDPOINTS.PROPERTIES.OVERVIEW, '/properties/management');
});

test('Room discovery query builder validates ranges, UUID v4 amenities CSV, and pagination', () => {
  assert.equal(isValidUuidV4(VALID_UUID_1), true);
  assert.equal(isValidUuidV4(INVALID_UUID), false);
  assert.ok(validateRoomId(INVALID_UUID));
  assert.equal(validateRoomId(VALID_UUID_1), null);

  const query = buildRoomSearchQueryParams({
    keyword: '  CMT8  ',
    province: ' TP.HCM ',
    district: ' Quận 10 ',
    minPrice: 3000000,
    maxPrice: 5000000,
    minArea: 20,
    maxArea: 40,
    capacity: 2,
    amenities: [VALID_UUID_1, VALID_UUID_2],
    sortBy: 'price_asc',
    page: 1,
    pageSize: 12,
  });

  assert.deepEqual(query, {
    keyword: 'CMT8',
    province: 'TP.HCM',
    district: 'Quận 10',
    minPrice: 3000000,
    maxPrice: 5000000,
    minArea: 20,
    maxArea: 40,
    capacity: 2,
    amenities: `${VALID_UUID_1},${VALID_UUID_2}`,
    sortBy: 'price_asc',
    page: 1,
    pageSize: 12,
  });

  // Range & pagination guards
  assert.throws(() => buildRoomSearchQueryParams({ minPrice: 6000000, maxPrice: 4000000 }));
  assert.throws(() => buildRoomSearchQueryParams({ minArea: 40, maxArea: 20 }));
  assert.throws(() => buildRoomSearchQueryParams({ page: 0 }));
  assert.throws(() => buildRoomSearchQueryParams({ pageSize: 51 }));
  assert.throws(() => buildRoomSearchQueryParams({ capacity: 51 }));
  assert.throws(() => buildRoomSearchQueryParams({ amenities: [INVALID_UUID] }));

  assert.deepEqual(publicRoomDiscoveryKeys.search({ page: 1, pageSize: 12 }), [
    'public-room-discovery',
    'search',
    { page: 1, pageSize: 12 },
  ]);
  assert.deepEqual(publicRoomDiscoveryKeys.detail(VALID_UUID_1), [
    'public-room-discovery',
    'detail',
    VALID_UUID_1,
  ]);
});

test('Landlord property validation and user-scoped query keys enforce OpenAPI rules', () => {
  assert.equal(
    validatePropertyPayload({
      name: 'Khu trọ An Gia',
      address: '285/12 CMT8, Quận 10, TP.HCM',
      houseRules: 'Giờ giấc tự do',
      coverImageUrl: 'https://res.cloudinary.com/rentmate/image/upload/cover.webp',
      amenityIds: [VALID_UUID_1],
    }),
    null,
  );

  assert.ok(validatePropertyPayload({ name: '   ', address: '123 Đường A' }));
  assert.ok(validatePropertyPayload({ name: 'Khu A', address: '  ' }));
  assert.ok(
    validatePropertyPayload({
      name: 'Khu A',
      address: '123 Đường A',
      coverImageUrl: 'javascript:alert(1)',
    }),
  );
  assert.ok(
    validatePropertyPayload({
      name: 'Khu A',
      address: '123 Đường A',
      amenityIds: [INVALID_UUID],
    }),
  );

  assert.deepEqual(
    buildLandlordPropertiesParams({ page: 2, pageSize: 20, search: '  An Gia ', status: 'ACTIVE' }),
    { page: 2, pageSize: 20, search: 'An Gia', status: 'ACTIVE' },
  );
  assert.throws(() => buildLandlordPropertiesParams({ pageSize: 51 }));

  assert.deepEqual(landlordPropertyKeys.list('landlord-1', { status: 'ACTIVE' }), [
    'landlord-properties',
    'landlord-1',
    'list',
    { status: 'ACTIVE' },
  ]);
  assert.deepEqual(publicPropertyKeys.detail(VALID_UUID_1), [
    'public-properties',
    'detail',
    VALID_UUID_1,
  ]);
});

test('Landlord room validation and operational status state machine block HELD/RENTED', () => {
  const validRoom = {
    roomCode: 'P.301',
    floor: 3,
    areaM2: 28.5,
    maxOccupants: 2,
    monthlyRent: 4500000,
    depositRequired: 4500000,
    electricityRate: 3800,
    waterRate: 25000,
    amenityIds: [VALID_UUID_1],
    serviceFees: [{ feeName: 'Phí quản lý', monthlyAmount: 150000, isRequired: true }],
  };

  assert.equal(validateRoomPayload(validRoom), null);
  assert.ok(validateRoomPayload({ ...validRoom, roomCode: ' ' }));
  assert.ok(validateRoomPayload({ ...validRoom, areaM2: 0 }));
  assert.ok(validateRoomPayload({ ...validRoom, maxOccupants: 0 }));
  assert.ok(validateRoomPayload({ ...validRoom, monthlyRent: -100 }));
  assert.ok(validateRoomPayload({ ...validRoom, amenityIds: [INVALID_UUID] }));
  assert.ok(
    validateRoomPayload({
      ...validRoom,
      serviceFees: [{ feeName: ' ', monthlyAmount: 100000, isRequired: false }],
    }),
  );

  // State machine: only VACANT <-> MAINTENANCE allowed
  assert.equal(validateOperationalStatusTransition('MAINTENANCE'), null);
  assert.equal(validateOperationalStatusTransition('VACANT'), null);
  assert.ok(validateOperationalStatusTransition('HELD'));
  assert.ok(validateOperationalStatusTransition('RENTED'));

  assert.deepEqual(
    buildLandlordRoomsParams({
      page: 1,
      pageSize: 10,
      search: ' P.301 ',
      occupancyStatus: 'VACANT',
      visibilityStatus: 'HIDDEN',
    }),
    {
      page: 1,
      pageSize: 10,
      search: 'P.301',
      occupancyStatus: 'VACANT',
      visibilityStatus: 'HIDDEN',
    },
  );
  assert.throws(() => buildLandlordRoomsParams({ page: 0 }));

  assert.deepEqual(landlordRoomKeys.list('landlord-1', VALID_UUID_1, { page: 1 }), [
    'landlord-rooms',
    'landlord-1',
    'property',
    VALID_UUID_1,
    'list',
    { page: 1 },
  ]);
});

test('Media upload validators enforce JPEG/PNG/WebP, 5MB, max 10 files, and Partial Success shape', () => {
  assert.ok(validateMediaImageFile(null, 'Ảnh bìa'));
  assert.ok(validateMediaImageFile({ type: 'image/gif', size: 1024 }, 'Ảnh bìa'));
  assert.ok(validateMediaImageFile({ type: 'image/jpeg', size: 0 }, 'Ảnh bìa'));
  assert.ok(
    validateMediaImageFile({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }, 'Ảnh bìa'),
  );
  assert.equal(
    validateMediaImageFile({ type: 'image/webp', size: 2 * 1024 * 1024 }, 'Ảnh bìa'),
    null,
  );

  assert.ok(validateRoomImageBatch([]));
  assert.ok(
    validateRoomImageBatch(
      Array.from({ length: 11 }, () => ({ type: 'image/jpeg', size: 1000 })),
    ),
  );
  assert.ok(
    validateRoomImageBatch([
      { type: 'image/jpeg', size: 1000 },
      { type: 'application/pdf', size: 1000 },
    ]),
  );
  assert.equal(
    validateRoomImageBatch([
      { type: 'image/jpeg', size: 1000 },
      { type: 'image/png', size: 2000 },
    ]),
    null,
  );

  assert.equal(
    isBatchUploadResponse({
      success: false,
      summary: { totalRequested: 2, succeeded: 0, failed: 2, remainingSlots: 0 },
      uploaded: [],
      failed: [],
    }),
    true,
  );
  assert.equal(isBatchUploadResponse({ success: false, code: 'VALIDATION_ERROR' }), false);
});
