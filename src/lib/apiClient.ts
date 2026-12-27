import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import { ENDPOINTS } from '@/api/endpoints';
import type { ApiError } from '@/types/api.types';
import {
  isJwtMatchingUser,
  SESSION_ENDED_OTHER_TAB_MESSAGE,
  setSessionConflictNotice,
  type ExpectedSessionUser,
} from '@/utils/authSessionSync';
import { parseRetryAfterSeconds } from '@/utils/contractValidators';
import { tokenStorage } from '@/utils/tokenStorage';

export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;
export const MULTIPART_UPLOAD_TIMEOUT_MS = 60_000;

const AUTH_NO_REFRESH_PATHS = [
  ENDPOINTS.AUTH.LOGIN,
  ENDPOINTS.AUTH.REGISTER,
  ENDPOINTS.AUTH.REFRESH,
  ENDPOINTS.AUTH.LOGOUT,
  ENDPOINTS.AUTH.FORGOT_PASSWORD,
  ENDPOINTS.AUTH.RESET_PASSWORD,
] as const;

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponseBody {
  accessToken: string;
  expiresIn: number;
}

interface BackendErrorBody {
  success?: false;
  code?: string;
  message?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

interface FailedQueueItem {
  resolve: (token: string) => void;
  reject: (reason: unknown) => void;
}

type UnauthorizedHandler = (reason?: 'expired' | 'session_conflict') => void;
type TokenRefreshedHandler = (nextAccessToken: string) => void;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: FailedQueueItem[] = [];
let unauthorizedHandler: UnauthorizedHandler | null = null;
let tokenRefreshedHandler: TokenRefreshedHandler | null = null;
let activeSessionExpectedUser: ExpectedSessionUser | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function setTokenRefreshedHandler(handler: TokenRefreshedHandler | null): void {
  tokenRefreshedHandler = handler;
}

export function setActiveSessionExpectedUser(user: ExpectedSessionUser | null): void {
  activeSessionExpectedUser = user;
}

function clearAuthAndNotify(reason: 'expired' | 'session_conflict' = 'expired'): void {
  if (reason !== 'session_conflict') {
    tokenStorage.clearAuth();
  }
  unauthorizedHandler?.(reason);
}

function processQueue(error: ApiError | null, nextToken: string | null): void {
  const queue = failedQueue;
  failedQueue = [];
  for (const item of queue) {
    if (error || !nextToken) {
      item.reject(error);
    } else {
      item.resolve(nextToken);
    }
  }
}

function shouldSkipRefresh(config?: AxiosRequestConfig): boolean {
  const url = (config?.url ?? '').split('?')[0];
  return AUTH_NO_REFRESH_PATHS.some((path) => url === path || url.endsWith(path));
}

function formatApiError(error: AxiosError<BackendErrorBody>): ApiError & { retryAfterSeconds?: number } {
  const retryAfterSeconds = parseRetryAfterSeconds(error.response?.headers);
  const fallbackMessage = !error.response
    ? 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng hoặc thử lại.'
    : error.message || 'An unexpected error occurred';
  return {
    statusCode: error.response?.status || 500,
    code: error.response?.data?.code,
    message: error.response?.data?.message || fallbackMessage,
    traceId: error.response?.data?.traceId,
    errors: error.response?.data?.errors,
    timestamp: new Date().toISOString(),
    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
  };
}

// Request Interceptor: Attach Bearer Access Token từ tokenStorage
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

export async function refreshAccessTokenShared(): Promise<string> {
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;
  let authHandled = false;
  try {
    const refreshResponse = await axios.post<RefreshResponseBody>(
      `${API_BASE_URL}${ENDPOINTS.AUTH.REFRESH}`,
      undefined,
      {
        timeout: DEFAULT_REQUEST_TIMEOUT_MS,
        withCredentials: true,
      },
    );
    const newAccessToken = refreshResponse.data?.accessToken;
    if (!newAccessToken) {
      const missingTokenError: ApiError = {
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Phiên đăng nhập đã hết hạn.',
        timestamp: new Date().toISOString(),
      };
      authHandled = true;
      isRefreshing = false;
      processQueue(missingTokenError, null);
      clearAuthAndNotify('expired');
      throw missingTokenError;
    }
    if (!isJwtMatchingUser(newAccessToken, activeSessionExpectedUser)) {
      const conflictError: ApiError = {
        statusCode: 401,
        code: 'SESSION_REPLACED',
        message: SESSION_ENDED_OTHER_TAB_MESSAGE,
        timestamp: new Date().toISOString(),
      };
      authHandled = true;
      isRefreshing = false;
      setSessionConflictNotice(SESSION_ENDED_OTHER_TAB_MESSAGE);
      processQueue(conflictError, null);
      clearAuthAndNotify('session_conflict');
      throw conflictError;
    }
    tokenStorage.setAccessToken(newAccessToken, tokenStorage.isRemembered());
    isRefreshing = false;
    processQueue(null, newAccessToken);
    try {
      tokenRefreshedHandler?.(newAccessToken);
    } catch {
      // ignore secondary callback error
    }
    return newAccessToken;
  } catch (refreshError) {
    isRefreshing = false;
    const isAxiosRefreshErr = axios.isAxiosError<BackendErrorBody>(refreshError);
    const hasHttpResponse = isAxiosRefreshErr && Boolean(refreshError.response);
    const isAuthFailure =
      !isAxiosRefreshErr ||
      refreshError.response?.status === 401 ||
      refreshError.response?.status === 403;
    const formatted: ApiError =
      refreshError &&
      typeof refreshError === 'object' &&
      'statusCode' in refreshError &&
      'message' in refreshError
        ? (refreshError as ApiError)
        : isAxiosRefreshErr
          ? formatApiError(refreshError)
          : {
              statusCode: 401,
              code: 'UNAUTHORIZED',
              message:
                refreshError instanceof Error && refreshError.message
                  ? refreshError.message
                  : 'Phiên đăng nhập đã hết hạn.',
              timestamp: new Date().toISOString(),
            };
    if (!authHandled) {
      processQueue(formatted, null);
      if (isAuthFailure && (!isAxiosRefreshErr || hasHttpResponse)) {
        clearAuthAndNotify('expired');
      }
    }
    throw formatted;
  } finally {
    isRefreshing = false;
  }
}

// Response Interceptor: Silent refresh token qua HttpOnly cookie + chuẩn hóa lỗi
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<BackendErrorBody>) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest)
    ) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessTokenShared();
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    if (status === 401 && !shouldSkipRefresh(originalRequest)) {
      clearAuthAndNotify();
    }

    return Promise.reject(formatApiError(error));
  },
);

export default apiClient;
