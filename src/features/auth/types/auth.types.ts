import type { AccountStatus, AuthTokens, User, UserRole } from '@/types';

export type BackendUserRole = 'TENANT' | 'LANDLORD' | 'ADMIN';

export interface BackendLoginRequest {
  username: string;
  password: string;
}

export interface BackendLoginUserDTO {
  userId: string;
  role: BackendUserRole;
  status: AccountStatus;
}

export interface BackendLoginResponse {
  user: BackendLoginUserDTO;
  accessToken: string;
  expiresIn: number;
}

export interface BackendRegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: true;
}

export interface BackendRegisterResponse {
  userId: string;
  fullName: string;
  role: 'TENANT';
  status: 'ACTIVE';
}

export interface BackendRefreshResponse {
  accessToken: string;
  expiresIn: number;
}

export interface BackendLogoutResponse {
  message: string;
}

export interface BackendCurrentUserResponse {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  role: BackendUserRole;
  status: AccountStatus;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  address: string | null;
  idCardNumber: string | null;
  idCardIssuedDate: string | null;
  idCardIssuedPlace: string | null;
}

export interface BackendResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponseData {
  user: User;
  tokens: AuthTokens;
  expiresIn?: number;
}

export interface RegisterCredentials {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword?: string;
  acceptedTerms?: boolean;
  role: 'tenant' | 'landlord';
}

export interface RegisterResponseData {
  user: User;
  tokens: AuthTokens;
  message: string;
}

export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface DemoAccount {
  role: UserRole;
  label: string;
  badge: string;
  email: string;
  password: string;
  description: string;
  targetRoute: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}
