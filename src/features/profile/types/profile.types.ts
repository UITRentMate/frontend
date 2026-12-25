import type { ChangeEvent, RefObject } from 'react';

import type { User } from '@/types';

export type ProfileTab = 'personal' | 'security';

export interface ProfileAvatarSectionProps {
  avatarUrl: string | null;
  avatarInitial: string;
  userName: string;
  isPending: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onOpenFilePicker: () => void;
  onAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export interface UpdateProfilePayload {
  name: string;
  phone?: string;
  dateOfBirth?: string | null;
  address?: string | null;
  idCardNumber?: string | null;
  idCardIssuedDate?: string | null;
  idCardIssuedPlace?: string | null;
  avatarFile?: File | null;
}

export interface BackendUpdateUserProfileRequest {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string | null;
  address?: string | null;
  idCardNumber?: string | null;
  idCardIssuedDate?: string | null;
  idCardIssuedPlace?: string | null;
}

export interface BackendChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UpdateProfileResponse {
  user: User;
  message: string;
}

export interface ProfileSettingsViewProps {
  className?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

export interface SecuritySettingsTabProps {
  className?: string;
}
