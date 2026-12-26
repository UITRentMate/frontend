import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { buildDistrictCounts } = await import(
  '../src/features/rooms/utils/discoveryMappers.ts'
);
const {
  applyPageToSearchParams,
  DEFAULT_DISCOVERY_PAGE_SIZE,
  parsePageFromSearchParams,
} = await import('../src/features/rooms/filters.ts');
const {
  validateLiveRoomForm,
  validateLiveRoomPricingForm,
  mapRoomItemToManagedRoom,
} = await import('../src/features/properties/utils/propertyManagementMappers.ts');
const { validateRoomPayload } = await import(
  '../src/features/landlord-rooms/utils/validation.ts'
);
const {
  canCancelViewingAppointment,
  formatIsoDateVi,
  getRentalStatusMeta,
  getViewingStatusMeta,
  resolveMyRequestsTab,
} = await import('../src/features/my-requests/utils/myRequestsHelpers.ts');

test('DEFAULT_DISCOVERY_PAGE_SIZE is 12 and page query param helpers handle valid/invalid values', () => {
  assert.equal(DEFAULT_DISCOVERY_PAGE_SIZE, 12);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('')), 1);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('page=0')), 1);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('page=-3')), 1);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('page=abc')), 1);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('page=2.5')), 1);
  assert.equal(parsePageFromSearchParams(new URLSearchParams('page=2')), 2);

  const p2 = applyPageToSearchParams(new URLSearchParams('district=Qu%E1%BA%ADn+10'), 2);
  assert.equal(p2.get('page'), '2');
  assert.equal(p2.get('district'), 'Quận 10');

  const p1 = applyPageToSearchParams(p2, 1);
  assert.equal(p1.get('page'), null);
  assert.equal(p1.get('district'), 'Quận 10');
});

test('buildDistrictCounts groups room cards by parsed district sorted by count desc then locale asc', () => {
  const makeCard = (roomId, address) => ({
    roomId,
    roomCode: 'P.101',
    title: 'Phòng',
    monthlyRent: 3000000,
    areaM2: 20,
    maxOccupants: 2,
    occupancyStatus: 'VACANT',
    coverImageUrl: null,
    address,
    propertyId: '550e8400-e29b-41d4-a716-446655440010',
    propertyName: 'Khu A',
    amenities: [],
  });

  const counts = buildDistrictCounts([
    makeCard('1', '10 Lê Văn Sỹ, Phường 14, Quận 3, TP.HCM'),
    makeCard('2', '218 Sư Vạn Hạnh, Phường 12, Quận 10, TP.HCM'),
    makeCard('3', '218 Sư Vạn Hạnh, Phường 12, Quận 10, TP.HCM'),
    makeCard('4', '69 Đường D2, Phường 25, Bình Thạnh, TP.HCM'),
    makeCard('5', '69 Đường D2, Phường 25, bình thạnh, TP.HCM'),
    makeCard('6', 'Địa chỉ thiếu quận'),
  ]);

  assert.deepEqual(counts, [
    { district: 'Bình Thạnh', count: 2 },
    { district: 'Quận 10', count: 2 },
    { district: 'Quận 3', count: 1 },
  ]);
});

test('room description maps cleanly and enforces max 2000 characters across landlord validators', () => {
  const mapped = mapRoomItemToManagedRoom({
    id: '550e8400-e29b-41d4-a716-446655440011',
    propertyId: '550e8400-e29b-41d4-a716-446655440010',
    roomCode: 'A101',
    description: 'Phòng thoáng mát gần công viên',
    floor: 1,
    areaM2: 25,
    maxOccupants: 2,
    monthlyRent: 3500000,
    depositRequired: 3500000,
    occupancyStatus: 'VACANT',
    visibilityStatus: 'VISIBLE',
    isArchived: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  });
  assert.equal(mapped.description, 'Phòng thoáng mát gần công viên');

  const okPayload = {
    roomCode: 'A102',
    description: 'a'.repeat(2000),
    areaM2: 25,
    maxOccupants: 2,
    monthlyRent: 3500000,
    depositRequired: 3500000,
    electricityRate: 3500,
    waterRate: 20000,
  };
  assert.equal(validateRoomPayload(okPayload), null);
  assert.ok(validateRoomPayload({ ...okPayload, description: 'a'.repeat(2001) }));

  const liveCreateErrors = validateLiveRoomForm(
    {
      code: 'A103',
      description: 'b'.repeat(2001),
      floor: '1',
      area: '25',
      capacity: '2',
      monthlyRent: '3500000',
      depositRequired: '3500000',
      electricityRate: '3500',
      waterRate: '20000',
    },
    [],
    '550e8400-e29b-41d4-a716-446655440010',
  );
  assert.ok(liveCreateErrors.description);

  const livePricingErrors = validateLiveRoomPricingForm({
    description: 'c'.repeat(2001),
    monthlyRent: '3500000',
    depositAmount: '3500000',
    electricityRate: '3500',
    waterRate: '20000',
    serviceFees: [],
  });
  assert.ok(livePricingErrors.description);
});

test('my-requests helpers resolve tabs, cancel guards, Vietnamese status labels and dates', () => {
  assert.equal(resolveMyRequestsTab(null, 'viewings'), 'viewings');
  assert.equal(resolveMyRequestsTab(null, 'rentals'), 'rentals');
  assert.equal(resolveMyRequestsTab('rentals', 'viewings'), 'rentals');
  assert.equal(resolveMyRequestsTab('rental-requests', 'viewings'), 'rentals');
  assert.equal(resolveMyRequestsTab('viewings', 'rentals'), 'viewings');
  assert.equal(resolveMyRequestsTab('viewing-appointments', 'rentals'), 'viewings');
  assert.equal(resolveMyRequestsTab('unknown', 'rentals'), 'rentals');

  assert.equal(canCancelViewingAppointment('PENDING'), true);
  assert.equal(canCancelViewingAppointment('CONFIRMED'), true);
  assert.equal(canCancelViewingAppointment('COMPLETED'), false);
  assert.equal(canCancelViewingAppointment('REJECTED'), false);
  assert.equal(canCancelViewingAppointment('CANCELLED'), false);

  assert.equal(getViewingStatusMeta('PENDING').label, 'Chờ xác nhận');
  assert.equal(getViewingStatusMeta('CONFIRMED').label, 'Đã xác nhận');
  assert.equal(getViewingStatusMeta('COMPLETED').label, 'Đã xem phòng');
  assert.equal(getViewingStatusMeta('REJECTED').label, 'Bị từ chối');
  assert.equal(getViewingStatusMeta('CANCELLED').label, 'Đã hủy');

  assert.equal(getRentalStatusMeta('PENDING').label, 'Chờ chủ trọ duyệt');
  assert.equal(getRentalStatusMeta('APPROVED').label, 'Đã duyệt');
  assert.equal(getRentalStatusMeta('REJECTED').label, 'Bị từ chối');

  assert.equal(formatIsoDateVi('2027-01-15'), '15/01/2027');
  assert.equal(formatIsoDateVi('2027-01-15T00:00:00.000Z'), '15/01/2027');
});
