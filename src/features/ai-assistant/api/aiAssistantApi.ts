import { ENDPOINTS } from '@/api/endpoints';
import { API_BASE_URL, apiClient, refreshAccessTokenShared } from '@/lib/apiClient';
import {
  mapContractApiError,
  parseRetryAfterSeconds,
} from '@/utils/contractValidators';
import { tokenStorage } from '@/utils/tokenStorage';

import type {
  AiAssistantHistoryMessage,
  AiAssistantQueryRequest,
  AiAssistantQueryResponse,
  AiAssistantStreamDoneResponse,
  AiMatchExplanationRequest,
  AiMatchExplanationResponse,
  AiRateLimitedError,
  AiRoomSearchRequest,
  AiRoomSearchResponse,
  AiUpdateActionStatusRequest,
} from '../types';
import { parseSseEventsFromBuffer } from '../utils/uiHelpers';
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

  async streamAssistant(
    input: AiAssistantQueryRequest,
    handlers: {
      onStart?: (payload: { userMessageId: string }) => void;
      onDelta?: (delta: string) => void;
    },
    signal?: AbortSignal,
  ): Promise<AiAssistantStreamDoneResponse> {
    const body = buildAiAssistantQueryBody(input);
    const url = `${API_BASE_URL.replace(/\/+$/, '')}${ENDPOINTS.AI_ASSISTANT.STREAM}`;

    const doFetch = (accessToken: string | null) =>
      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify(body),
        signal,
      });

    let response = await doFetch(tokenStorage.getAccessToken());
    if (response.status === 401 && !signal?.aborted) {
      let freshToken: string;
      try {
        freshToken = await refreshAccessTokenShared();
      } catch (refreshError) {
        const apiErr = (refreshError && typeof refreshError === 'object'
          ? refreshError
          : {}) as Partial<AiRateLimitedError> & { message?: string };
        const message =
          typeof apiErr.message === 'string' && apiErr.message.trim()
            ? apiErr.message
            : refreshError instanceof Error && refreshError.message
              ? refreshError.message
              : 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
        const err = new Error(message) as Error & AiRateLimitedError;
        err.statusCode = typeof apiErr.statusCode === 'number' ? apiErr.statusCode : 401;
        err.code = typeof apiErr.code === 'string' ? apiErr.code : 'UNAUTHORIZED';
        if (apiErr.traceId) err.traceId = apiErr.traceId;
        if (apiErr.errors) err.errors = apiErr.errors;
        if (typeof apiErr.retryAfterSeconds === 'number') {
          err.retryAfterSeconds = apiErr.retryAfterSeconds;
        }
        throw err;
      }
      response = await doFetch(freshToken);
    }

    if (response.status === 429) {
      const errBody = await response.json().catch(() => ({}));
      const retryHeader = response.headers.get('retry-after');
      throwIfRateLimited(429, errBody, retryHeader ? { 'retry-after': retryHeader } : {});
    }

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as RateLimitPayload;
      const err = new Error(
        errBody.message ?? AI_ERROR_MESSAGES[errBody.code ?? ''] ?? 'Không thể gửi câu hỏi tới trợ lý AI.',
      ) as Error & AiRateLimitedError;
      err.statusCode = response.status;
      err.code = errBody.code;
      throw err;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('text/event-stream')) {
      throw new Error('Phản hồi từ trợ lý AI không đúng định dạng luồng dữ liệu.');
    }

    if (!response.body) {
      throw new Error('Trình duyệt không hỗ trợ đọc luồng phản hồi trực tiếp.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let donePayload: AiAssistantStreamDoneResponse | null = null;

    const handleEvents = (rawChunk: string) => {
      const parsed = parseSseEventsFromBuffer(buffer + rawChunk);
      buffer = parsed.remainder;

      for (const evt of parsed.events) {
        let data: unknown = null;
        try {
          data = JSON.parse(evt.data);
        } catch {
          continue;
        }
        if (evt.event === 'start' && data && typeof data === 'object') {
          handlers.onStart?.(data as { userMessageId: string });
        } else if (evt.event === 'delta' && data && typeof data === 'object') {
          const text = (data as { text?: unknown }).text;
          if (typeof text === 'string' && text.length > 0) {
            handlers.onDelta?.(text);
          }
        } else if (evt.event === 'done' && data && typeof data === 'object') {
          donePayload = data as AiAssistantStreamDoneResponse;
        } else if (evt.event === 'error' && data && typeof data === 'object') {
          const msg = (data as { message?: unknown }).message;
          throw new Error(
            typeof msg === 'string' && msg.trim()
              ? msg
              : 'Không thể xử lý câu hỏi lúc này.',
          );
        }
      }
    };

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        handleEvents(decoder.decode(value, { stream: true }));
      }
      const tail = decoder.decode();
      if (tail || buffer.trim()) {
        handleEvents(`${tail}\n\n`);
      }
    } finally {
      await reader.cancel().catch(() => {});
    }

    if (!donePayload) {
      throw new Error('Kết nối tới trợ lý AI bị gián đoạn. Vui lòng thử lại.');
    }
    return donePayload;
  },

  async getHistory(signal?: AbortSignal): Promise<AiAssistantHistoryMessage[]> {
    try {
      const response = await apiClient.get<{ messages: AiAssistantHistoryMessage[] }>(
        ENDPOINTS.AI_ASSISTANT.HISTORY,
        { signal },
      );
      return Array.isArray(response.data?.messages) ? response.data.messages : [];
    } catch (error) {
      throw handleAiError(error, 'Không thể tải lịch sử trò chuyện.');
    }
  },

  async clearHistory(): Promise<void> {
    try {
      await apiClient.delete(ENDPOINTS.AI_ASSISTANT.HISTORY);
    } catch (error) {
      throw handleAiError(error, 'Không thể xóa lịch sử trò chuyện.');
    }
  },

  async updateActionStatus(
    messageId: string,
    input: AiUpdateActionStatusRequest,
  ): Promise<AiAssistantHistoryMessage> {
    try {
      const response = await apiClient.patch<{ message: AiAssistantHistoryMessage }>(
        ENDPOINTS.AI_ASSISTANT.ACTION_STATUS(messageId),
        input,
      );
      return response.data.message;
    } catch (error) {
      throw handleAiError(error, 'Không thể cập nhật trạng thái thẻ xác nhận.');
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
