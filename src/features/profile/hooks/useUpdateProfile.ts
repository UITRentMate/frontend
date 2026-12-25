import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { tokenStorage } from '@/utils/tokenStorage';

import { authKeys } from '@/features/auth/hooks/authKeys';

import { profileApi, type PartialProfileUpdateError } from '../services/profileApi';
import type { UpdateProfilePayload, UpdateProfileResponse } from '../types';
import { profileKeys } from './profileKeys';

const MAX_STORAGE_DATA_URL_LENGTH = 256 * 1024; // Tránh vượt quota ~5MB của Web Storage

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user, setUser, logout } = useAuth();

  return useMutation<UpdateProfileResponse, Error, UpdateProfilePayload>({
    mutationKey: profileKeys.update(),
    mutationFn: (payload: UpdateProfilePayload) => {
      if (!user) {
        return Promise.reject(
          new Error('Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại.')
        );
      }
      return profileApi.updateProfile(payload, user);
    },
    onSuccess: (data) => {
      // 1. Đồng bộ AuthContext
      setUser(data.user);

      // 2. Lưu vào tokenStorage an toàn (bỏ qua data URL quá lớn để không chạm QuotaExceededError)
      const isOversizedDataUrl =
        typeof data.user.avatarUrl === 'string' &&
        data.user.avatarUrl.startsWith('data:') &&
        data.user.avatarUrl.length > MAX_STORAGE_DATA_URL_LENGTH;

      const userForStorage = isOversizedDataUrl
        ? { ...data.user, avatarUrl: user?.avatarUrl }
        : data.user;
      tokenStorage.setUser(userForStorage, tokenStorage.isRemembered());

      // 3. Cập nhật cache Auth bằng dữ liệu mới nhất và invalidate cache profile
      queryClient.setQueryData(authKeys.currentUser(), data.user);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    onError: (error) => {
      // Nếu phần text đã lưu thành công trước khi upload avatar lỗi, đồng bộ state/cache ngay
      const savedUser = (error as PartialProfileUpdateError | null)?.savedUser;
      if (savedUser && tokenStorage.getAccessToken()) {
        setUser(savedUser);
        tokenStorage.setUser(savedUser, tokenStorage.isRemembered());
        queryClient.setQueryData(authKeys.currentUser(), savedUser);
        queryClient.invalidateQueries({ queryKey: profileKeys.all });
      }
      // Nếu interceptor đã xóa token do 401 Unauthorized, đồng bộ đăng xuất ngay trên AuthContext
      if (!tokenStorage.getAccessToken()) {
        void logout();
      }
    },
  });
}

export default useUpdateProfile;
