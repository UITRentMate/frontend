import type { ReactNode } from 'react';

export type UserRole = 'tenant' | 'landlord' | 'admin';

export type AccountStatus = 'ACTIVE' | 'LOCKED' | 'INACTIVE';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  phoneNumber?: string;
  status?: AccountStatus;
  dateOfBirth?: string | null;
  address?: string | null;
  idCardNumber?: string | null;
  idCardIssuedDate?: string | null;
  idCardIssuedPlace?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export interface AuthProviderProps {
  children: ReactNode;
}
