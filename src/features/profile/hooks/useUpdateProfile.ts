import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { tokenStorage } from '@/utils/tokenStorage';

import { authKeys } from '@/features/auth/hooks/authKeys';

import { profileApi, type PartialProfileUpdateError } from '../services/profileApi';
import type { UpdateProfilePayload, UpdateProfileResponse } from '../types';
import { profileKeys } from './profileKeys';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuth();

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
      // 1. Đồng bộ AuthContext (chỉ giữ trong RAM / React state)
      setUser(data.user);

      // 2. Cập nhật cache Auth bằng dữ liệu mới nhất và invalidate cache profile
      queryClient.setQueryData(authKeys.currentUser(), data.user);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    onError: (error) => {
      // Nếu phần text đã lưu thành công trước khi upload avatar lỗi, đồng bộ state/cache ngay
      const savedUser = (error as PartialProfileUpdateError | null)?.savedUser;
      if (savedUser && tokenStorage.getAccessToken()) {
        setUser(savedUser);
        queryClient.setQueryData(authKeys.currentUser(), savedUser);
        queryClient.invalidateQueries({ queryKey: profileKeys.all });
      }
      // Lưu ý: 401 refresh thất bại đã được apiClient.clearAuthAndNotify() đồng bộ trực tiếp,
      // không gọi logout() thừa để tránh race xóa cookie phiên đăng nhập mới.
    },
  });
}

export default useUpdateProfile;
