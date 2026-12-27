import type {
  BackendChangePasswordRequest,
  BackendUpdateUserProfileRequest,
  ChangePasswordPayload,
  UpdateProfilePayload,
} from '../types';

function normalizeNullableString(value: string | null): string | null {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function buildUpdateProfileRequest(
  payload: UpdateProfilePayload,
): BackendUpdateUserProfileRequest {
  const body: BackendUpdateUserProfileRequest = {};

  if (payload.name !== undefined) {
    body.fullName = payload.name.trim();
  }
  if (payload.phone !== undefined) {
    body.phone = payload.phone.trim();
  }
  if (payload.dateOfBirth !== undefined) {
    body.dateOfBirth = normalizeNullableString(payload.dateOfBirth);
  }
  if (payload.address !== undefined) {
    body.address = normalizeNullableString(payload.address);
  }
  if (payload.idCardNumber !== undefined) {
    body.idCardNumber = normalizeNullableString(payload.idCardNumber);
  }
  if (payload.idCardIssuedDate !== undefined) {
    body.idCardIssuedDate = normalizeNullableString(payload.idCardIssuedDate);
  }
  if (payload.idCardIssuedPlace !== undefined) {
    body.idCardIssuedPlace = normalizeNullableString(payload.idCardIssuedPlace);
  }

  return body;
}

export function buildChangePasswordRequest(
  payload: ChangePasswordPayload,
): BackendChangePasswordRequest {
  return {
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
    confirmNewPassword: payload.confirmPassword,
  };
}
