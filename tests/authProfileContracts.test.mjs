// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  buildLoginRequest,
  buildRegisterRequest,
  buildResetPasswordRequest,
  mapBackendRole,
  mapCurrentUserToUser,
} = await import('../src/features/auth/utils/authMappers.ts');
const { buildUpdateProfileRequest, buildChangePasswordRequest } = await import(
  '../src/features/profile/utils/profileMappers.ts'
);
const {
  PASSWORD_MAX_LENGTH,
  getUtf8ByteLength,
  isStrongBackendPassword,
  isValidVnPhone,
  validateChangePasswordRules,
} = await import('../src/utils/validators.ts');
const { validateAvatarFile } = await import(
  '../src/features/profile/utils/avatarValidation.ts'
);
const {
  validateRejectReason,
  validateVerificationFile,
} = await import('../src/features/landlord-verifications/utils/validation.ts');
const { landlordVerificationKeys } = await import(
  '../src/features/landlord-verifications/hooks/landlordVerificationKeys.ts'
);

test('Endpoints match backend OpenAPI specs for auth, profile, and landlord verifications', () => {
  assert.equal(ENDPOINTS.AUTH.LOGIN, '/auth/login');
  assert.equal(ENDPOINTS.AUTH.REGISTER, '/auth/register');
  assert.equal(ENDPOINTS.AUTH.REFRESH, '/auth/refresh');
  assert.equal(ENDPOINTS.AUTH.LOGOUT, '/auth/logout');
  assert.equal(ENDPOINTS.AUTH.ME, '/users/me');
  assert.equal(ENDPOINTS.AUTH.FORGOT_PASSWORD, '/auth/forgot-password');
  assert.equal(ENDPOINTS.AUTH.RESET_PASSWORD, '/auth/reset-password');

  assert.equal(ENDPOINTS.USERS.ME, '/users/me');
  assert.equal(ENDPOINTS.USERS.AVATAR, '/users/me/avatar');
  assert.equal(ENDPOINTS.USERS.CHANGE_PASSWORD, '/users/me/password');

  assert.equal(ENDPOINTS.LANDLORD_VERIFICATIONS.SUBMIT, '/landlord-verifications');
  assert.equal(ENDPOINTS.LANDLORD_VERIFICATIONS.ME, '/landlord-verifications/me');
  assert.equal(
    ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_LIST,
    '/admin/landlord-verifications',
  );
  assert.equal(
    ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_APPROVE('app-1'),
    '/admin/landlord-verifications/app-1/approve',
  );
  assert.equal(
    ENDPOINTS.LANDLORD_VERIFICATIONS.ADMIN_REJECT('app-1'),
    '/admin/landlord-verifications/app-1/reject',
  );
});

test('Auth mappers convert frontend payloads to exact backend OpenAPI schemas', () => {
  assert.equal(mapBackendRole('TENANT'), 'tenant');
  assert.equal(mapBackendRole('LANDLORD'), 'landlord');
  assert.equal(mapBackendRole('ADMIN'), 'admin');

  assert.deepEqual(
    buildLoginRequest({ email: '  user@rentmate.vn ', password: 'Password@123' }),
    { username: 'user@rentmate.vn', password: 'Password@123' },
  );

  assert.deepEqual(
    buildRegisterRequest({
      fullName: ' Nguyen Van A ',
      email: ' USER@EXAMPLE.COM ',
      phone: '0901234567',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: true,
      role: 'tenant',
    }),
    {
      fullName: 'Nguyen Van A',
      email: 'user@example.com',
      phone: '0901234567',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: true,
    },
  );

  assert.deepEqual(
    buildResetPasswordRequest({
      token: '  abc123  ',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    }),
    {
      token: 'abc123',
      newPassword: 'NewPassword@123',
      confirmNewPassword: 'NewPassword@123',
    },
  );

  const mapped = mapCurrentUserToUser({
    userId: '550e8400-e29b-41d4-a716-446655440000',
    fullName: 'Nguyen Van A',
    email: 'a@example.com',
    phone: '0901234567',
    role: 'LANDLORD',
    status: 'ACTIVE',
    avatarUrl: null,
    dateOfBirth: '2000-05-15',
    address: 'TP. Thu Duc',
    idCardNumber: '079201001234',
    idCardIssuedDate: '2021-05-10',
    idCardIssuedPlace: 'Cuc CSQLHC',
  });
  assert.equal(mapped.id, '550e8400-e29b-41d4-a716-446655440000');
  assert.equal(mapped.name, 'Nguyen Van A');
  assert.equal(mapped.role, 'landlord');
  assert.equal(mapped.phoneNumber, '0901234567');
  assert.equal(mapped.avatarUrl, undefined);
  assert.equal(mapped.idCardNumber, '079201001234');
});

test('Profile mappers emit only allowed keys per user-profile-and-auth-recovery.yaml', () => {
  const req = buildUpdateProfileRequest({
    name: '  Nguyễn Văn A  ',
    phone: '0912345678',
    dateOfBirth: null,
    address: '  123 Võ Văn Ngân  ',
    idCardNumber: '079201001234',
  });
  assert.deepEqual(req, {
    fullName: 'Nguyễn Văn A',
    phone: '0912345678',
    dateOfBirth: null,
    address: '123 Võ Văn Ngân',
    idCardNumber: '079201001234',
  });
  assert.equal('name' in req, false);
  assert.equal('avatarFile' in req, false);

  assert.deepEqual(
    buildChangePasswordRequest({
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@456',
      confirmPassword: 'NewPassword@456',
    }),
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@456',
      confirmNewPassword: 'NewPassword@456',
    },
  );
});

test('Landlord verification validators and query keys enforce OpenAPI rules', () => {
  assert.ok(validateRejectReason('ngắn'));
  assert.ok(validateRejectReason('a'.repeat(1001)));
  assert.equal(
    validateRejectReason('Ảnh CCCD mặt sau bị lóa sáng, vui lòng tải lại rõ nét hơn.'),
    null,
  );

  assert.ok(validateVerificationFile(null, 'CCCD mặt trước'));
  assert.ok(
    validateVerificationFile({ type: 'application/pdf', size: 1024 }, 'Sổ hồng'),
  );
  assert.ok(
    validateVerificationFile({ type: 'image/png', size: 6 * 1024 * 1024 }, 'CCCD mặt sau'),
  );
  assert.equal(
    validateVerificationFile({ type: 'image/webp', size: 1024 * 500 }, 'CCCD mặt trước'),
    null,
  );

  assert.deepEqual(landlordVerificationKeys.mine('user-1'), [
    'landlord-verifications',
    'user-1',
    'mine',
  ]);
  assert.deepEqual(landlordVerificationKeys.adminList('admin-1', { status: 'PENDING', page: 1, limit: 20 }), [
    'landlord-verifications',
    'admin-1',
    'admin',
    'list',
    { status: 'PENDING', page: 1, limit: 20 },
  ]);
});

test('PR #47 review fixes: password bytes/complexity, acceptedTerms, nullable profile fields, and WebP avatar', async () => {
  // Password policy matches backend (8-72 UTF-8 bytes, lower/upper/digit/special)
  assert.equal(PASSWORD_MAX_LENGTH, 72);
  assert.equal(isStrongBackendPassword('Abcd123!'), true);
  assert.equal(isStrongBackendPassword('abcd1234'), false);
  assert.equal(isStrongBackendPassword('Abcd1234'), false);
  assert.equal(isStrongBackendPassword('Abcdefg!'), false);
  assert.equal(isStrongBackendPassword('a'.repeat(70) + 'A1!'), false);

  // Multi-byte UTF-8 check: 40 Vietnamese 'ệ' chars = 120 UTF-8 bytes (> 72 bytes)
  const multiBytePassword = `${'ệ'.repeat(40)}Aa1!`;
  assert.ok(multiBytePassword.length < 72);
  assert.ok(getUtf8ByteLength(multiBytePassword) > 72);
  assert.equal(isStrongBackendPassword(multiBytePassword), false);

  assert.equal(isValidVnPhone('0901234567'), true);
  assert.equal(isValidVnPhone('1234567890'), false);
  assert.ok(
    validateChangePasswordRules({
      currentPassword: 'OldPassword@123',
      newPassword: 'weakpassword',
      confirmPassword: 'weakpassword',
    }),
  );

  // Registration rejects acceptedTerms: false
  assert.throws(() =>
    buildRegisterRequest({
      fullName: 'Nguyen Van A',
      email: 'a@example.com',
      phone: '0901234567',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: false,
      role: 'tenant',
    }),
  );

  // Profile mapper converts empty/whitespace strings to null for nullable fields
  assert.deepEqual(
    buildUpdateProfileRequest({
      name: 'Nguyen Van A',
      dateOfBirth: '',
      address: '   ',
      idCardNumber: '',
      idCardIssuedDate: '   ',
      idCardIssuedPlace: '',
    }),
    {
      fullName: 'Nguyen Van A',
      dateOfBirth: null,
      address: null,
      idCardNumber: null,
      idCardIssuedDate: null,
      idCardIssuedPlace: null,
    },
  );

  // Avatar validator supports real WebP magic bytes and rejects fake WebP
  const validWebpBytes = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ]);
  const validWebpFile = new File([validWebpBytes], 'avatar.webp', { type: 'image/webp' });
  assert.equal(await validateAvatarFile(validWebpFile), null);

  const fakeWebpFile = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])], 'fake.webp', {
    type: 'image/webp',
  });
  assert.ok(await validateAvatarFile(fakeWebpFile));
});
