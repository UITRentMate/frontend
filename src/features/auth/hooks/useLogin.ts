import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../services/authApi';
import { authKeys } from './authKeys';
import { tokenStorage } from '@/utils/tokenStorage';
import type { LoginCredentials, LoginResponseData } from '../types/auth.types';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<LoginResponseData, Error, LoginCredentials>({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (data) => {
      // Chỉ giữ accessToken trong RAM; thông tin user nằm ở React state và Query cache
      tokenStorage.setAccessToken(data.tokens.accessToken);

      // Dọn sạch cache phiên cũ trước khi lưu thông tin người dùng mới
      queryClient.clear();
      // Cập nhật cache TanStack Query
      queryClient.setQueryData(authKeys.currentUser(), data.user);
    },
  });
}

export default useLogin;
