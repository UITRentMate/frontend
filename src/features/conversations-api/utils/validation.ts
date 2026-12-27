import {
  isValidIsoDateTimeWithOffset,
  isValidUuid,
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  ConversationListParams,
  MessageHistoryParams,
  OpenConversationRequest,
  SendMessageValidationInput,
} from '../types';

export const CHAT_MESSAGE_MAX_LENGTH = 2000;
export const CONVERSATION_SEARCH_MAX_LENGTH = 120;
export const CONVERSATION_BEFORE_MAX_LENGTH = 64;

export function buildConversationListParams(
  params?: ConversationListParams,
): ConversationListParams {
  if (!params) return {};
  const paginationErr = validatePagination(params.page, params.limit, 50);
  if (paginationErr) throw new Error(paginationErr);

  const result: ConversationListParams = {};
  if (params.category !== undefined) result.category = params.category;
  if (params.page !== undefined) result.page = params.page;
  if (params.limit !== undefined) result.limit = params.limit;
  if (params.search !== undefined) {
    const trimmed = params.search.trim();
    if (trimmed.length > CONVERSATION_SEARCH_MAX_LENGTH) {
      throw new Error(`Từ khóa tìm kiếm không được vượt quá ${CONVERSATION_SEARCH_MAX_LENGTH} ký tự.`);
    }
    if (trimmed.length > 0) result.search = trimmed;
  }
  return result;
}

export function buildMessageHistoryParams(
  params?: MessageHistoryParams,
): MessageHistoryParams {
  if (!params) return {};
  const paginationErr = validatePagination(undefined, params.limit, 100);
  if (paginationErr) throw new Error(paginationErr);

  const result: MessageHistoryParams = {};
  if (params.limit !== undefined) result.limit = params.limit;
  if (params.direction !== undefined) result.direction = params.direction;
  if (params.attachment !== undefined) result.attachment = params.attachment;
  if (params.before !== undefined) {
    const trimmed = params.before.trim();
    if (trimmed.length > CONVERSATION_BEFORE_MAX_LENGTH) {
      throw new Error(`Con trỏ phân trang before không vượt quá ${CONVERSATION_BEFORE_MAX_LENGTH} ký tự.`);
    }
    if (trimmed.length > 0) {
      if (!isValidUuid(trimmed) && !isValidIsoDateTimeWithOffset(trimmed)) {
        throw new Error('Con trỏ phân trang before phải là UUID hoặc thời gian ISO 8601 có múi giờ.');
      }
      result.before = trimmed;
    }
  }
  return result;
}

export function validateOpenConversationPayload(
  payload: OpenConversationRequest,
): string | null {
  if (!isValidUuid(payload.relatedId)) {
    return 'Mã ngữ cảnh liên quan không đúng định dạng UUID.';
  }
  return null;
}

export function validateSendMessageInput(
  input: SendMessageValidationInput,
): string | null {
  const rawText = input.content ?? input.text ?? '';
  const trimmed = rawText.trim();
  const hasFile = Boolean(input.file);

  if (!trimmed && !hasFile) {
    return 'Tin nhắn phải có nội dung văn bản hoặc 1 ảnh đính kèm.';
  }
  if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
    return `Nội dung tin nhắn không được vượt quá ${CHAT_MESSAGE_MAX_LENGTH} ký tự.`;
  }
  if (input.file) {
    const fileErr = validateImageUploadFile(input.file, 'Ảnh đính kèm');
    if (fileErr) return fileErr;
  }
  return null;
}
