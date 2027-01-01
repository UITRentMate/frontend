import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ROUTES } = await import('../src/routes/paths.ts');
const { validateKycConsent } = await import(
  '../src/features/landlord-verifications/utils/validation.ts'
);

test('validateKycConsent returns Vietnamese error when consent is unchecked', () => {
  assert.equal(
    validateKycConsent(false),
    'Vui lòng đồng ý với Chính sách bảo mật trước khi gửi hồ sơ xác minh',
  );
});

test('validateKycConsent returns null when consent is accepted', () => {
  assert.equal(validateKycConsent(true), null);
});

test('ROUTES exposes public /terms and /privacy paths', () => {
  assert.equal(ROUTES.TERMS, '/terms');
  assert.equal(ROUTES.PRIVACY, '/privacy');
});
