import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  applyBboxToSearchParams,
  buildGoogleMapsDirectionsUrl,
  buildOsmLinkUrl,
  formatCompactVndPrice,
  groupRoomsByPropertyForMap,
  isValidBbox,
  isValidCoordinatePair,
  parseBboxFromSearchParams,
} = await import('../src/features/maps/utils/mapHelpers.ts');
const { buildRoomSearchQueryParams } = await import(
  '../src/features/room-discovery/utils/searchQuery.ts'
);

test('formatCompactVndPrice formats Vietnamese compact price pills', () => {
  assert.equal(formatCompactVndPrice(3_500_000), '3,5tr');
  assert.equal(formatCompactVndPrice(4_000_000), '4tr');
  assert.equal(formatCompactVndPrice(900_000), '900k');
  assert.equal(formatCompactVndPrice(0), 'Liên hệ');
});

test('isValidCoordinatePair and isValidBbox validate WGS84 bounds', () => {
  assert.equal(isValidCoordinatePair(10.77758, 106.68089), true);
  assert.equal(isValidCoordinatePair(null, 106.68), false);
  assert.equal(isValidCoordinatePair(95, 106.68), false);
  assert.equal(isValidCoordinatePair(10.77, 181), false);

  assert.equal(
    isValidBbox({ minLat: 10.7, maxLat: 10.9, minLng: 106.6, maxLng: 106.85 }),
    true,
  );
  assert.equal(
    isValidBbox({ minLat: 10.95, maxLat: 10.7, minLng: 106.6, maxLng: 106.85 }),
    false,
  );
});

test('groupRoomsByPropertyForMap aggregates rooms per property and skips null coordinates', () => {
  const points = groupRoomsByPropertyForMap([
    {
      roomId: 'r1',
      propertyId: 'p1',
      propertyName: 'Khu A',
      address: 'Q3',
      monthlyRent: 4_000_000,
      coverImageUrl: null,
      latitude: 10.77,
      longitude: 106.68,
    },
    {
      roomId: 'r2',
      propertyId: 'p1',
      propertyName: 'Khu A',
      address: 'Q3',
      monthlyRent: 3_200_000,
      coverImageUrl: 'https://example.com/a.jpg',
      latitude: 10.77,
      longitude: 106.68,
    },
    {
      roomId: 'r3',
      propertyId: 'p2',
      propertyName: 'No Coords',
      address: 'Q1',
      monthlyRent: 5_000_000,
      coverImageUrl: null,
      latitude: null,
      longitude: null,
    },
  ]);

  assert.equal(points.length, 1);
  assert.equal(points[0].propertyId, 'p1');
  assert.equal(points[0].vacantCount, 2);
  assert.equal(points[0].minRent, 3_200_000);
  assert.equal(points[0].coverImageUrl, 'https://example.com/a.jpg');
});

test('bbox URL query helpers and buildRoomSearchQueryParams enforce paired 4 bounds', () => {
  const params = applyBboxToSearchParams(new URLSearchParams('view=map'), {
    minLat: 10.7,
    maxLat: 10.9,
    minLng: 106.6,
    maxLng: 106.85,
  });
  assert.deepEqual(parseBboxFromSearchParams(params), {
    minLat: 10.7,
    maxLat: 10.9,
    minLng: 106.6,
    maxLng: 106.85,
  });

  const cleared = applyBboxToSearchParams(params, undefined);
  assert.equal(parseBboxFromSearchParams(cleared), undefined);
  assert.equal(cleared.get('view'), 'map');

  assert.throws(() =>
    buildRoomSearchQueryParams({ minLat: 10.7, maxLat: 10.9 }),
  );
  const query = buildRoomSearchQueryParams({
    minLat: 10.7,
    maxLat: 10.9,
    minLng: 106.6,
    maxLng: 106.85,
  });
  assert.equal(query.minLat, 10.7);
  assert.equal(query.maxLng, 106.85);
});

test('external map URLs build clean Google Maps directions and OpenStreetMap links', () => {
  assert.ok(
    buildGoogleMapsDirectionsUrl(10.870008, 106.803054).includes('10.870008%2C106.803054'),
  );
  assert.ok(
    buildOsmLinkUrl(10.870008, 106.803054, 15).includes('mlat=10.870008&mlon=106.803054'),
  );
});
