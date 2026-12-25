// 2. Cấu hình, API client & endpoints toàn cục (@/)
import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiError, User } from '@/types';
import { tokenStorage } from '@/utils/tokenStorage';

// 5. Types, mappers & mock nội bộ feature
import type {
  BackendCurrentUserResponse,
  BackendLoginResponse,
  BackendLogoutResponse,
  BackendRefreshResponse,
  BackendRegisterResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginCredentials,
  LoginResponseData,
  RegisterCredentials,
  RegisterResponseData,
  ResetPasswordPayload,
  ResetPasswordResponse,
} from '../types/auth.types';
import {
  buildLoginRequest,
  buildRegisterRequest,
  buildResetPasswordRequest,
  mapBackendRole,
  mapCurrentUserToUser,
} from '../utils/authMappers';
import {
  authenticateMockUser,
  delay,
  forgotPasswordMock,
  registerMockUser,
  resetPasswordMock,
} from './mockAuthData';

function isNetworkOfflineError(apiErr: Partial<ApiError>): boolean {
  const statusCode = apiErr?.statusCode;
  return (
    !statusCode ||
    (statusCode === 500 &&
      (!apiErr.message ||
        apiErr.message.includes('Network Error') ||
        apiErr.message.includes('An unexpected error')))
  );
}

function createDetailedApiError(apiErr: Partial<ApiError>, fallback: string): Error & Partial<ApiError> {
  const detailed = new Error(apiErr.message || fallback) as Error & Partial<ApiError>;
  if (typeof apiErr.statusCode === 'number') detailed.statusCode = apiErr.statusCode;
  if (typeof apiErr.code === 'string') detailed.code = apiErr.code;
  if (typeof apiErr.traceId === 'string') detailed.traceId = apiErr.traceId;
  if (apiErr.errors && typeof apiErr.errors === 'object') {
    detailed.errors = apiErr.errors;
  }
  return detailed;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponseData> => {
    try {
      const response = await apiClient.post<BackendLoginResponse>(
        ENDPOINTS.AUTH.LOGIN,
        buildLoginRequest(credentials),
      );
      const { user: loginUser, accessToken, expiresIn } = response.data;
      const rememberMe = Boolean(credentials.rememberMe);

      // Tạm lưu accessToken để gọi GET /users/me lấy đầy đủ hồ sơ cá nhân
      tokenStorage.setAccessToken(accessToken, rememberMe);

      let hydratedUser: User = {
        id: loginUser.userId,
        name: credentials.email.trim(),
        email: credentials.email.trim(),
        role: mapBackendRole(loginUser.role),
        status: loginUser.status,
      };

      try {
        const meResponse = await apiClient.get<BackendCurrentUserResponse>(
          ENDPOINTS.AUTH.ME,
        );
        hydratedUser = mapCurrentUserToUser(meResponse.data);
      } catch (meError) {
        const meApiErr = meError as Partial<ApiError>;
        if (meApiErr?.statusCode === 401 || meApiErr?.statusCode === 403) {
          tokenStorage.clearAuth();
          throw createDetailedApiError(
            meApiErr,
            'Không thể xác thực thông tin tài khoản. Vui lòng đăng nhập lại.',
          );
        }
        // Giữ thông tin tối thiểu từ /auth/login nếu /users/me lỗi mạng/5xx tạm thời
      }

      return {
        user: hydratedUser,
        tokens: { accessToken },
        expiresIn,
      };
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      if (apiErr?.statusCode && apiErr.statusCode < 500) {
        throw createDetailedApiError(apiErr, 'Email hoặc mật khẩu không chính xác.');
      }
      if (
        apiErr?.statusCode === 500 &&
        apiErr.message &&
        !apiErr.message.includes('Network Error') &&
        !apiErr.message.includes('An unexpected error')
      ) {
        throw new Error(apiErr.message);
      }
      if (!(import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true')) {
        throw new Error(apiErr?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại sau.');
      }
      await delay(500);
      return authenticateMockUser(credentials);
    }
  },

  register: async (credentials: RegisterCredentials): Promise<RegisterResponseData> => {
    try {
      const payload = buildRegisterRequest(credentials);
      const response = await apiClient.post<BackendRegisterResponse>(
        ENDPOINTS.AUTH.REGISTER,
        payload,
      );
      const created = response.data;
      const mappedUser: User = {
        id: created.userId,
        name: created.fullName,
        email: payload.email,
        phoneNumber: payload.phone,
        role: mapBackendRole(created.role),
        status: created.status,
      };
      return {
        user: mappedUser,
        tokens: { accessToken: '' },
        message: 'Đăng ký tài khoản thành công! Vui lòng đăng nhập để tiếp tục.',
      };
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      if (apiErr?.statusCode && apiErr.statusCode < 500) {
        throw createDetailedApiError(apiErr, 'Đăng ký tài khoản không thành công.');
      }
      if (
        apiErr?.statusCode === 500 &&
        apiErr.message &&
        !apiErr.message.includes('Network Error') &&
        !apiErr.message.includes('An unexpected error')
      ) {
        throw new Error(apiErr.message);
      }
      if (!(import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true')) {
        throw new Error(apiErr?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại sau.');
      }
      await delay(500);
      return registerMockUser(credentials);
    }
  },

  refresh: async (): Promise<BackendRefreshResponse> => {
    const response = await apiClient.post<BackendRefreshResponse>(ENDPOINTS.AUTH.REFRESH);
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post<BackendLogoutResponse>(ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Không chặn đăng xuất phía client nếu backend tạm thời offline
    }
  },

  getCurrentUser: async (): Promise<User | null> => {
    try {
      const response = await apiClient.get<BackendCurrentUserResponse>(ENDPOINTS.AUTH.ME);
      return mapCurrentUserToUser(response.data);
    } catch {
      return null;
    }
  },

  forgotPassword: async (payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
    try {
      const response = await apiClient.post<ForgotPasswordResponse>(
        ENDPOINTS.AUTH.FORGOT_PASSWORD,
        { email: payload.email.trim().toLowerCase() },
      );
      return response.data;
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      const statusCode = apiErr?.statusCode;

      if (statusCode && statusCode >= 400 && statusCode < 500) {
        throw new Error(apiErr.message || 'Không thể gửi yêu cầu đặt lại mật khẩu.');
      }

      if (
        import.meta.env.DEV &&
        import.meta.env.VITE_USE_MOCK === 'true' &&
        isNetworkOfflineError(apiErr)
      ) {
        return forgotPasswordMock(payload);
      }

      throw new Error('Hệ thống đang gặp sự cố tạm thời. Vui lòng thử lại sau.');
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<ResetPasswordResponse> => {
    try {
      const response = await apiClient.post<ResetPasswordResponse>(
        ENDPOINTS.AUTH.RESET_PASSWORD,
        buildResetPasswordRequest(payload),
      );
      return response.data;
    } catch (error) {
      const apiErr = error as Partial<ApiError>;
      const statusCode = apiErr?.statusCode;
      const errorCode = apiErr?.code;

      if (
        errorCode === 'INVALID_OR_EXPIRED_RESET_TOKEN' ||
        statusCode === 401 ||
        statusCode === 404 ||
        statusCode === 410
      ) {
        const tokenError = new Error(
          'Liên kết đặt lại mật khẩu đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu gửi lại email.',
        );
        tokenError.name = 'ResetTokenError';
        throw tokenError;
      }
      if (statusCode && statusCode >= 400 && statusCode < 500) {
        throw new Error(
          apiErr.message || 'Thông tin đặt lại mật khẩu không hợp lệ. Vui lòng kiểm tra lại.',
        );
      }

      if (
        import.meta.env.DEV &&
        import.meta.env.VITE_USE_MOCK === 'true' &&
        isNetworkOfflineError(apiErr)
      ) {
        return resetPasswordMock(payload);
      }

      throw new Error('Hệ thống đang gặp sự cố tạm thời. Vui lòng thử lại sau.');
    }
  },
};

export default authApi;
