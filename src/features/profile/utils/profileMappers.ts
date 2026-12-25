import type {
  BackendChangePasswordRequest,
  BackendUpdateUserProfileRequest,
  ChangePasswordPayload,
  UpdateProfilePayload,
} from '../types';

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
    body.dateOfBirth = payload.dateOfBirth === null ? null : payload.dateOfBirth.trim();
  }
  if (payload.address !== undefined) {
    body.address = payload.address === null ? null : payload.address.trim();
  }
  if (payload.idCardNumber !== undefined) {
    body.idCardNumber =
      payload.idCardNumber === null ? null : payload.idCardNumber.trim();
  }
  if (payload.idCardIssuedDate !== undefined) {
    body.idCardIssuedDate =
      payload.idCardIssuedDate === null ? null : payload.idCardIssuedDate.trim();
  }
  if (payload.idCardIssuedPlace !== undefined) {
    body.idCardIssuedPlace =
      payload.idCardIssuedPlace === null ? null : payload.idCardIssuedPlace.trim();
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
