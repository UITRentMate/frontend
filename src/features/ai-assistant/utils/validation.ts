import { isValidUuid, validatePagination } from '@/utils/contractValidators';

import type {
  AiAssistantQueryRequest,
  AiHistoryMessage,
  AiMatchExplanationRequest,
  AiRoomSearchRequest,
  AiStatus,
} from '../types';

export const AI_LIMITS = {
  QUESTION_MIN: 3,
  QUESTION_MAX: 500,
  HISTORY_MAX_ITEMS: 6,
  HISTORY_CONTENT_MAX: 500,
  SEARCH_QUERY_MIN: 3,
  SEARCH_QUERY_MAX: 300,
  SEARCH_PAGE_MAX: 1000,
  SEARCH_PAGE_SIZE_MAX: 30,
} as const;

export function buildAiAssistantQueryBody(
  input: AiAssistantQueryRequest,
): AiAssistantQueryRequest {
  const question = input.question.trim();
  if (question.length < AI_LIMITS.QUESTION_MIN || question.length > AI_LIMITS.QUESTION_MAX) {
    throw new Error(
      `Câu hỏi phải từ ${AI_LIMITS.QUESTION_MIN} đến ${AI_LIMITS.QUESTION_MAX} ký tự.`,
    );
  }

  const body: AiAssistantQueryRequest = { question };
  if (input.history !== undefined) {
    if (input.history.length > AI_LIMITS.HISTORY_MAX_ITEMS) {
      throw new Error(`Lịch sử hội thoại chỉ được tối đa ${AI_LIMITS.HISTORY_MAX_ITEMS} tin nhắn.`);
    }
    const sanitizedHistory: AiHistoryMessage[] = input.history.map((item) => {
      const content = item.content.trim();
      if (!content || content.length > AI_LIMITS.HISTORY_CONTENT_MAX) {
        throw new Error(
          `Nội dung lịch sử hội thoại phải từ 1 đến ${AI_LIMITS.HISTORY_CONTENT_MAX} ký tự.`,
        );
      }
      return { role: item.role, content };
    });
    if (sanitizedHistory.length > 0) {
      body.history = sanitizedHistory;
    }
  }
  return body;
}

export function buildAiRoomSearchBody(input: AiRoomSearchRequest): AiRoomSearchRequest {
  const query = input.query.trim();
  if (query.length < AI_LIMITS.SEARCH_QUERY_MIN || query.length > AI_LIMITS.SEARCH_QUERY_MAX) {
    throw new Error(
      `Câu tìm phòng phải từ ${AI_LIMITS.SEARCH_QUERY_MIN} đến ${AI_LIMITS.SEARCH_QUERY_MAX} ký tự.`,
    );
  }
  if (
    input.page !== undefined &&
    (!Number.isInteger(input.page) || input.page < 1 || input.page > AI_LIMITS.SEARCH_PAGE_MAX)
  ) {
    throw new Error(`page phải là số nguyên từ 1 đến ${AI_LIMITS.SEARCH_PAGE_MAX}.`);
  }
  const paginationErr = validatePagination(undefined, input.pageSize, AI_LIMITS.SEARCH_PAGE_SIZE_MAX);
  if (paginationErr) throw new Error(paginationErr);

  const body: AiRoomSearchRequest = { query };
  if (input.page !== undefined) body.page = input.page;
  if (input.pageSize !== undefined) body.pageSize = input.pageSize;
  return body;
}

export function validateAiMatchExplanationRequest(
  input: AiMatchExplanationRequest,
): string | null {
  if (!isValidUuid(input.candidateProfileId)) {
    return 'Mã hồ sơ ứng viên không đúng định dạng UUID.';
  }
  return null;
}

export function isAiDegradedResponse(response: {
  aiStatus: AiStatus;
  fallbackUsed: boolean;
}): boolean {
  return response.aiStatus === 'DEGRADED' || response.fallbackUsed;
}
