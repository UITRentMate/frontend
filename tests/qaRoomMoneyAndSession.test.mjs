// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  formatVndInput,
  parseVndInput,
  sanitizeVndDigits,
} = await import('../src/utils/formatCurrency.ts');
const {
  formatMeterReadingInput,
  normalizeMeterReadingForSubmit,
  sanitizeMeterReadingInput,
} = await import('../src/utils/formatMeterReading.ts');
const {
  decodeJwtIdentity,
  isJwtMatchingUser,
} = await import('../src/utils/authSessionSync.ts');
const { validateRoomPayload } = await import(
  '../src/features/landlord-rooms/utils/validation.ts'
);

function makeFakeJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature`;
}

test('VND input helpers format thousands with dots and sanitize cleanly', () => {
  assert.equal(sanitizeVndDigits('35000'), '35000');
  assert.equal(sanitizeVndDigits('35.000 đ'), '35000');
  assert.equal(sanitizeVndDigits('0035000'), '35000');
  assert.equal(sanitizeVndDigits('000'), '0');
  assert.equal(sanitizeVndDigits(''), '');

  assert.equal(formatVndInput('35000'), '35.000');
  assert.equal(formatVndInput('3500000'), '3.500.000');
  assert.equal(formatVndInput('35000000'), '35.000.000');
  assert.equal(formatVndInput(12500000), '12.500.000');
  assert.equal(formatVndInput('0'), '0');
  assert.equal(formatVndInput(''), '');
  assert.equal(formatVndInput(null), '');

  assert.equal(parseVndInput('3.500.000'), 3_500_000);
  assert.equal(parseVndInput('35.000'), 35_000);
  assert.equal(Number.isNaN(parseVndInput('')), true);
});

test('meter reading helpers strip leading zeros and format thousands with dots', () => {
  assert.equal(sanitizeMeterReadingInput('05'), '5');
  assert.equal(sanitizeMeterReadingInput('001234'), '1234');
  assert.equal(sanitizeMeterReadingInput('000'), '0');
  assert.equal(sanitizeMeterReadingInput('1.2345'), '12345');
  assert.equal(sanitizeMeterReadingInput('0,5'), '0.5');
  assert.equal(sanitizeMeterReadingInput(',5'), '0.5');
  assert.equal(sanitizeMeterReadingInput('00,5'), '0.5');
  assert.equal(sanitizeMeterReadingInput('1.234,'), '1234.');
  assert.equal(sanitizeMeterReadingInput('1.234,5678'), '1234.567');
  assert.equal(sanitizeMeterReadingInput('1.234,5,6'), '1234.56');
  assert.equal(sanitizeMeterReadingInput('12345678901'), '123456789');
  assert.equal(sanitizeMeterReadingInput(''), '');

  assert.equal(formatMeterReadingInput(''), '');
  assert.equal(formatMeterReadingInput('0'), '0');
  assert.equal(formatMeterReadingInput('1234'), '1.234');
  assert.equal(formatMeterReadingInput('1234567'), '1.234.567');
  assert.equal(formatMeterReadingInput('1234.'), '1.234,');
  assert.equal(formatMeterReadingInput('1234.5'), '1.234,5');
  assert.equal(formatMeterReadingInput('0.5'), '0,5');

  assert.equal(normalizeMeterReadingForSubmit('1234.'), '1234');
  assert.equal(normalizeMeterReadingForSubmit(' 1234.5 '), '1234.5');
  assert.equal(normalizeMeterReadingForSubmit(''), '');
});

test('authSessionSync detects cross-tab user mismatches while allowing same-user role upgrades', () => {
  const landlordJwt = makeFakeJwt({ sub: 'user-landlord-1', role: 'LANDLORD' });
  const adminJwt = makeFakeJwt({ sub: 'user-admin-1', role: 'ADMIN' });

  assert.deepEqual(decodeJwtIdentity(landlordJwt), {
    sub: 'user-landlord-1',
    role: 'landlord',
  });
  assert.equal(decodeJwtIdentity('invalid.token'), null);

  assert.equal(
    isJwtMatchingUser(landlordJwt, { id: 'user-landlord-1', role: 'landlord' }),
    true,
  );
  assert.equal(
    isJwtMatchingUser(adminJwt, { id: 'user-landlord-1', role: 'landlord' }),
    false,
  );
  assert.equal(
    isJwtMatchingUser(
      makeFakeJwt({ sub: 'user-landlord-1', role: 'LANDLORD' }),
      { id: 'user-landlord-1', role: 'tenant' },
    ),
    true,
  );
  assert.equal(isJwtMatchingUser(adminJwt, null), true);
});

test('validateRoomPayload enforces Postgres Decimal(14,2) and Decimal(12,2) upper bounds', () => {
  const validPayload = {
    roomCode: 'P.201',
    floor: 2,
    areaM2: 25,
    maxOccupants: 2,
    monthlyRent: 999_999_999_999,
    depositRequired: 999_999_999_999,
    electricityRate: 9_999_999_999,
    waterRate: 9_999_999_999,
    amenityIds: [],
    serviceFees: [{ feeName: 'Wifi', monthlyAmount: 999_999_999_999, isRequired: true }],
  };
  assert.equal(validateRoomPayload(validPayload), null);

  assert.match(
    validateRoomPayload({ ...validPayload, monthlyRent: 2_384_902_384_092 }) ?? '',
    /Giá thuê hàng tháng/,
  );
  assert.match(
    validateRoomPayload({ ...validPayload, depositRequired: 84_293_029_384_209 }) ?? '',
    /Tiền đặt cọc/,
  );
  assert.match(
    validateRoomPayload({ ...validPayload, electricityRate: 10_000_000_000 }) ?? '',
    /Đơn giá điện/,
  );
  assert.match(
    validateRoomPayload({
      ...validPayload,
      serviceFees: [{ feeName: 'Wifi', monthlyAmount: 1_000_000_000_000, isRequired: true }],
    }) ?? '',
    /phí dịch vụ/,
  );
});
