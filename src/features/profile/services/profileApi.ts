import { ENDPOINTS } from '@/api/endpoints';
import type { BackendCurrentUserResponse } from '@/features/auth/types/auth.types';
import { mapCurrentUserToUser } from '@/features/auth/utils/authMappers';
import apiClient, { MULTIPART_UPLOAD_TIMEOUT_MS } from '@/lib/apiClient';
import type { ApiError, User } from '@/types';
import { validateChangePasswordRules } from '@/utils';

import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
} from '../types';
import { validateAvatarFile } from '../utils/avatarValidation';
import {
  buildChangePasswordRequest,
  buildUpdateProfileRequest,
} from '../utils/profileMappers';
import { changePasswordMock, updateProfileMock } from './mockProfileData';

export interface PartialProfileUpdateError extends Error {
  savedUser?: User;
}

const isOfflineError = (apiErr: Partial<ApiError>): boolean => {
  const statusCode = apiErr?.statusCode;
  return (
    !statusCode ||
    (statusCode === 500 &&
      (!apiErr.message ||
        apiErr.message.includes('Network Error') ||
        apiErr.message.includes('An unexpected error')))
  );
};

export const profileApi = {
  /**
   * Upload ảnh đại diện qua POST /api/v1/users/me/avatar (multipart field: "avatar")
   */
  uploadAvatar: async (avatarFile: File): Promise<User> => {
    const fileError = await validateAvatarFile(avatarFile);
    if (fileError) {
      throw new Error(fileError);
    }

    const formData = new FormData();
    formData.append('avatar', avatarFile);

    const response = await apiClient.post<BackendCurrentUserResponse>(
      ENDPOINTS.USERS.AVATAR,
      formData,
      {
        headers: { 'Content-Type': undefined },
        timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
      },
    );
    return mapCurrentUserToUser(response.data);
  },

  /**
   * Cập nhật hồ sơ qua PUT /api/v1/users/me và (nếu có) tải avatar qua POST /api/v1/users/me/avatar
   */
  updateProfile: async (
    payload: UpdateProfilePayload,
    currentUser: User,
  ): Promise<UpdateProfileResponse> => {
    const trimmedName = payload.name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 150) {
      throw new Error('Họ và tên phải từ 2 đến 150 ký tự.');
    }

    if (payload.avatarFile) {
      const fileError = await validateAvatarFile(payload.avatarFile);
      if (fileError) {
        throw new Error(fileError);
      }
    }

    let savedTextUser: User | undefined;

    try {
      const profileRequest = buildUpdateProfileRequest(payload);
      const profileResponse = await apiClient.put<BackendCurrentUserResponse>(
        ENDPOINTS.USERS.ME,
        profileRequest,
      );
      savedTextUser = mapCurrentUserToUser(profileResponse.data);
      let updatedUser = savedTextUser;

      if (payload.avatarFile) {
        updatedUser = await profileApi.uploadAvatar(payload.avatarFile);
      }

      return {
        user: updatedUser,
        message: 'Cập nhật hồ sơ cá nhân thành công!',
      };
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      const statusCode = apiErr?.statusCode;
      const code = apiErr?.code;

      const wrapError = (message: string): PartialProfileUpdateError => {
        const finalMessage = savedTextUser
          ? `Đã lưu thông tin cá nhân, nhưng chưa tải được ảnh đại diện: ${message}`
          : message;
        const err: PartialProfileUpdateError = new Error(finalMessage);
        if (savedTextUser) {
          err.savedUser = savedTextUser;
        }
        return err;
      };

      if (statusCode === 401 || statusCode === 403 || code === 'ACCOUNT_LOCKED') {
        throw wrapError(
          apiErr.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        );
      }
      if (code === 'PHONE_ALREADY_EXISTS' || statusCode === 409) {
        throw wrapError('Số điện thoại đã được tài khoản khác sử dụng.');
      }
      if (code === 'FILE_TOO_LARGE' || statusCode === 413) {
        throw wrapError('Dung lượng ảnh đại diện vượt quá giới hạn cho phép (5MB).');
      }
      if (code === 'UNSUPPORTED_MEDIA_TYPE' || statusCode === 415) {
        throw wrapError('Chỉ hỗ trợ file ảnh định dạng JPEG, PNG hoặc WebP.');
      }
      if (statusCode && statusCode >= 400 && statusCode < 500) {
        throw wrapError(apiErr.message || 'Thông tin cập nhật không hợp lệ. Vui lòng kiểm tra lại.');
      }

      if (
        !savedTextUser &&
        import.meta.env.DEV &&
        import.meta.env.VITE_USE_MOCK === 'true' &&
        isOfflineError(apiErr)
      ) {
        return updateProfileMock(payload, currentUser);
      }

      throw wrapError('Không thể cập nhật hồ sơ lúc này. Vui lòng thử lại sau.');
    }
  },

  /**
   * Đổi mật khẩu qua PATCH /api/v1/users/me/password
   */
  changePassword: async (payload: ChangePasswordPayload): Promise<ChangePasswordResponse> => {
    const validationError = validateChangePasswordRules(payload);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      const response = await apiClient.patch<{ message?: string }>(
        ENDPOINTS.USERS.CHANGE_PASSWORD,
        buildChangePasswordRequest(payload),
      );
      const data = response.data;
      return {
        success: true,
        message:
          typeof data?.message === 'string' && data.message.trim()
            ? data.message
            : 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
      };
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      const statusCode = apiErr?.statusCode;
      const code = apiErr?.code;

      if (code === 'INVALID_CURRENT_PASSWORD') {
        throw new Error('Mật khẩu hiện tại không đúng.');
      }
      if (statusCode === 400 || statusCode === 422) {
        throw new Error(
          apiErr.message ||
            'Mật khẩu hiện tại không chính xác hoặc mật khẩu mới không hợp lệ.',
        );
      }
      if (statusCode === 401 || statusCode === 403) {
        throw new Error(
          apiErr.message || 'Mật khẩu hiện tại không chính xác hoặc phiên đăng nhập đã hết hạn.',
        );
      }
      if (statusCode && statusCode >= 400 && statusCode < 500) {
        throw new Error(apiErr.message || 'Không thể đổi mật khẩu. Vui lòng kiểm tra lại thông tin.');
      }

      if (
        import.meta.env.DEV &&
        import.meta.env.VITE_USE_MOCK === 'true' &&
        isOfflineError(apiErr)
      ) {
        return changePasswordMock(payload);
      }

      throw new Error('Không thể đổi mật khẩu lúc này. Vui lòng thử lại sau.');
    }
  },
};

export default profileApi;
