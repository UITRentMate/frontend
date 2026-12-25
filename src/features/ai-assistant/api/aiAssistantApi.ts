import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  mapContractApiError,
  parseRetryAfterSeconds,
} from '@/utils/contractValidators';

import type {
  AiAssistantQueryRequest,
  AiAssistantQueryResponse,
  AiMatchExplanationRequest,
  AiMatchExplanationResponse,
  AiRateLimitedError,
  AiRoomSearchRequest,
  AiRoomSearchResponse,
} from '../types';
import {
  buildAiAssistantQueryBody,
  buildAiRoomSearchBody,
  validateAiMatchExplanationRequest,
} from '../utils/validation';

const AI_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  UNAUTHORIZED: 'Vui lòng đăng nhập để sử dụng trợ lý AI.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  FORBIDDEN: 'Bạn không có quyền sử dụng tính năng AI này.',
  ROOMMATE_PROFILE_REQUIRED: 'Vui lòng tạo hồ sơ ở ghép trước khi giải thích ghép đôi.',
  ROOMMATE_CANDIDATE_NOT_FOUND: 'Hồ sơ ứng viên không tồn tại hoặc không khả dụng.',
  RATE_LIMITED: 'Bạn đã gửi quá nhiều yêu cầu AI. Vui lòng thử lại sau ít phút.',
  VALIDATION_ERROR: 'Dữ liệu yêu cầu AI không hợp lệ.',
};

interface RateLimitPayload {
  code?: string;
  message?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

function throwIfRateLimited(status: number, data: unknown, headers: unknown): void {
  if (status !== 429) return;
  const body = (data && typeof data === 'object' ? data : {}) as RateLimitPayload;
  const retryAfterSeconds = parseRetryAfterSeconds(headers);
  const message = retryAfterSeconds !== undefined
    ? `Bạn đã gửi quá nhiều yêu cầu AI. Vui lòng thử lại sau ${retryAfterSeconds} giây.`
    : (body.message ?? AI_ERROR_MESSAGES.RATE_LIMITED);
  const err = new Error(message) as Error & AiRateLimitedError;
  err.statusCode = 429;
  err.code = body.code ?? 'RATE_LIMITED';
  err.traceId = body.traceId;
  err.errors = body.errors;
  err.retryAfterSeconds = retryAfterSeconds;
  throw err;
}

function handleAiError(error: unknown, fallback: string): Error {
  const apiErr = error as Partial<AiRateLimitedError> | null;
  if (apiErr?.statusCode === 429 && error instanceof Error) {
    return error;
  }
  return mapContractApiError(error, AI_ERROR_MESSAGES, fallback);
}

export const aiAssistantApi = {
  async queryAssistant(
    input: AiAssistantQueryRequest,
    signal?: AbortSignal,
  ): Promise<AiAssistantQueryResponse> {
    const body = buildAiAssistantQueryBody(input);
    try {
      const response = await apiClient.post<AiAssistantQueryResponse>(
        ENDPOINTS.AI_ASSISTANT.QUERY,
        body,
        {
          signal,
          validateStatus: (status) => (status >= 200 && status < 300) || status === 429,
        },
      );
      throwIfRateLimited(response.status, response.data, response.headers);
      return response.data;
    } catch (error) {
      throw handleAiError(error, 'Không thể gửi câu hỏi tới trợ lý AI.');
    }
  },

  async searchRooms(
    input: AiRoomSearchRequest,
    signal?: AbortSignal,
  ): Promise<AiRoomSearchResponse> {
    const body = buildAiRoomSearchBody(input);
    try {
      const response = await apiClient.post<AiRoomSearchResponse>(
        ENDPOINTS.AI_ASSISTANT.ROOM_SEARCH,
        body,
        {
          signal,
          validateStatus: (status) => (status >= 200 && status < 300) || status === 429,
        },
      );
      throwIfRateLimited(response.status, response.data, response.headers);
      return response.data;
    } catch (error) {
      throw handleAiError(error, 'Không thể tìm phòng bằng AI NLP.');
    }
  },

  async explainRoommateMatch(
    input: AiMatchExplanationRequest,
    signal?: AbortSignal,
  ): Promise<AiMatchExplanationResponse> {
    const err = validateAiMatchExplanationRequest(input);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<AiMatchExplanationResponse>(
        ENDPOINTS.AI_ASSISTANT.ROOMMATE_MATCH_EXPLANATION,
        { candidateProfileId: input.candidateProfileId.trim() },
        {
          signal,
          validateStatus: (status) => (status >= 200 && status < 300) || status === 429,
        },
      );
      throwIfRateLimited(response.status, response.data, response.headers);
      return response.data;
    } catch (error) {
      throw handleAiError(error, 'Không thể tạo giải thích ghép đôi AI.');
    }
  },
};

export default aiAssistantApi;
