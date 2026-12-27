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
  decodeJwtIdentity,
  isJwtMatchingUser,
} = await import('../src/utils/authSessionSync.ts');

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

test('authSessionSync detects cross-tab user and role mismatches from JWT payload', () => {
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
      makeFakeJwt({ sub: 'user-landlord-1', role: 'TENANT' }),
      { id: 'user-landlord-1', role: 'landlord' },
    ),
    false,
  );
  assert.equal(isJwtMatchingUser(adminJwt, null), true);
});
