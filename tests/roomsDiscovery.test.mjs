// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { roomDiscoveryKeys } = await import(
  '../src/features/rooms/hooks/roomDiscoveryKeys.ts'
);
const { EMPTY_FILTERS, matchesFilters } = await import(
  '../src/features/rooms/filters.ts'
);
const { formatAddress, formatShortAddress, formatVnd, normalizeText } = await import(
  '../src/lib/format.ts'
);
const { mockRooms } = await import('../src/features/rooms/data/mockRooms.ts');

async function withDiscoveryMockAdapter(run) {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => null },
  });

  const { registerRoomsDiscoveryMockAdapter } = await import(
    '../src/features/rooms/api/roomsDiscoveryMockHandler.ts'
  );
  const cleanup = registerRoomsDiscoveryMockAdapter();

  try {
    const { roomsApi } = await import('../src/features/rooms/api/roomsApi.ts');
    await run(roomsApi);
  } finally {
    cleanup();
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
    if (originalSessionStorage) {
      Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage);
    } else {
      delete globalThis.sessionStorage;
    }
  }
}

test('Discovery query keys and formatting helpers behave deterministically', () => {
  assert.deepEqual(roomDiscoveryKeys.featured(), ['discovery-rooms', 'featured']);
  assert.deepEqual(roomDiscoveryKeys.detail('r-001'), ['discovery-rooms', 'detail', 'r-001']);
  assert.equal(normalizeText('  Phòng Đẹp   Quận 10  '), 'phong dep quan 10');
  assert.match(formatVnd(4500000), /4\.500\.000/);

  const sample = mockRooms.find((r) => r.id === 'r-003');
  assert.ok(sample);
  assert.ok(formatAddress(sample.address).includes('285/12 CMT8'));
  assert.equal(formatShortAddress(sample), 'P. 12, Q. 10');
});

test('matchesFilters filters by district, maxPrice, amenity, and Vietnamese keyword traits', () => {
  const availableHomeRooms = mockRooms.filter(
    (r) => r.collection === 'home' && r.status === 'available',
  );
  assert.equal(availableHomeRooms.length, 6);

  const byDistrict = availableHomeRooms.filter((r) =>
    matchesFilters(r, { ...EMPTY_FILTERS, district: 'Q. Cầu Giấy' }),
  );
  assert.equal(byDistrict.length, 1);
  assert.equal(byDistrict[0].id, 'r-002');

  const underFourMillion = availableHomeRooms.filter((r) =>
    matchesFilters(r, { ...EMPTY_FILTERS, keyword: 'Dưới 4 triệu/tháng' }),
  );
  assert.ok(underFourMillion.every((r) => r.priceVnd < 4_000_000));
  assert.ok(underFourMillion.some((r) => r.id === 'r-001'));
  assert.ok(underFourMillion.some((r) => r.id === 'r-004'));

  const withBalcony = availableHomeRooms.filter((r) =>
    matchesFilters(r, { ...EMPTY_FILTERS, amenity: 'Ban công' }),
  );
  assert.ok(withBalcony.some((r) => r.id === 'r-001'));
  assert.ok(withBalcony.some((r) => r.id === 'r-006'));
});

test('Discovery roomsApi uses shared mock adapter, supports AbortSignal, and maps 404 detail to null', async () => {
  await withDiscoveryMockAdapter(async (api) => {
    const featured = await api.getFeaturedRooms();
    assert.equal(featured.length, 3);

    const available = await api.getAvailableRooms(EMPTY_FILTERS);
    assert.equal(available.length, 6);
    assert.ok(available.every((r) => r.images.length >= 4));
    assert.ok(available.every((r) => r.roomAmenities.length + r.propertyAmenities.length >= 9));

    const detail = await api.getRoomById('r-001');
    assert.ok(detail);
    assert.equal(detail.roomCode, 'AG-302');
    assert.ok(detail.buildingSummary);
    assert.ok(detail.landlordSummary);

    const missing = await api.getRoomById('non-existent-room-id');
    assert.equal(missing, null);

    const buildings = await api.getBuildings();
    assert.equal(buildings.length, 3);

    const controller = new AbortController();
    controller.abort();
    await assert.rejects(() => api.getAvailableRooms(EMPTY_FILTERS, controller.signal));
  });
});
