import type { User, UserRole } from '@/types';

import type {
  BackendCurrentUserResponse,
  BackendLoginRequest,
  BackendRegisterRequest,
  BackendResetPasswordRequest,
  BackendUserRole,
  LoginCredentials,
  RegisterCredentials,
  ResetPasswordPayload,
} from '../types/auth.types';

export function mapBackendRole(role: BackendUserRole): UserRole {
  if (role === 'ADMIN') return 'admin';
  if (role === 'LANDLORD') return 'landlord';
  return 'tenant';
}

export function mapCurrentUserToUser(dto: BackendCurrentUserResponse): User {
  return {
    id: dto.userId,
    name: dto.fullName,
    email: dto.email,
    role: mapBackendRole(dto.role),
    status: dto.status,
    phoneNumber: dto.phone,
    avatarUrl: dto.avatarUrl ?? undefined,
    dateOfBirth: dto.dateOfBirth,
    address: dto.address,
    idCardNumber: dto.idCardNumber,
    idCardIssuedDate: dto.idCardIssuedDate,
    idCardIssuedPlace: dto.idCardIssuedPlace,
  };
}

export function buildLoginRequest(credentials: LoginCredentials): BackendLoginRequest {
  return {
    username: credentials.email.trim(),
    password: credentials.password,
  };
}

export function buildRegisterRequest(
  credentials: RegisterCredentials,
): BackendRegisterRequest {
  if (credentials.acceptedTerms !== true) {
    throw new Error('Bạn cần đồng ý với Điều khoản dịch vụ để đăng ký.');
  }
  return {
    fullName: credentials.fullName.trim(),
    email: credentials.email.trim().toLowerCase(),
    phone: credentials.phone.trim(),
    password: credentials.password,
    confirmPassword: credentials.confirmPassword ?? credentials.password,
    acceptedTerms: true,
  };
}

export function buildResetPasswordRequest(
  payload: ResetPasswordPayload,
): BackendResetPasswordRequest {
  return {
    token: payload.token.trim(),
    newPassword: payload.newPassword,
    confirmNewPassword: payload.confirmPassword,
  };
}
