import { ENDPOINTS } from '@/api/endpoints';
import { getMockMessageDetail, getMockMessageSummaries, sendMockMessage } from '@/api/messageDetailMockData';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';
import type {
  MessageConversationDetail,
  MessageEntry,
  MessageListQueryParams,
  MessageListResponse,
  SendMessagePayload,
} from '@/types/message.types';
import {
  MAX_MESSAGES_PAGE_SIZE,
  filterAndPaginateMessages,
  isValidMessageCategoryFilter,
  normalizeMessageConversationItem,
  normalizeMessageListResponse,
  normalizeMessageSearch,
  normalizePositiveInt,
} from '@/utils/messageValidation';

const useMock = import.meta.env.DEV && import.meta.env.VITE_MESSAGES_MOCK === 'true';

function isMessageEntry(value: MessageEntry | null | undefined): value is MessageEntry {
  return Boolean(
    value &&
    typeof value.id === 'string' &&
    (value.direction === 'incoming' || value.direction === 'outgoing') &&
    typeof value.text === 'string' &&
    typeof value.sentAt === 'string' &&
    (!value.attachment ||
      (typeof value.attachment.name === 'string' && typeof value.attachment.url === 'string'))
  );
}

function readSentMessage(response: ApiResponse<MessageEntry> | undefined): MessageEntry {
  if (!isMessageEntry(response?.data)) {
    throw new Error('Dữ liệu tin nhắn không hợp lệ.');
  }
  return response.data;
}

/**
 * Messages API service for retrieving customer conversation threads.
 */
export const messagesApi = {
  /**
   * Fetches paginated conversation threads filtered by optional category and search query.
   */
  async getMessages(params: MessageListQueryParams = {}, userId = 'anonymous'): Promise<MessageListResponse> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return filterAndPaginateMessages(getMockMessageSummaries(userId), params);
    }

    const queryParams: Record<string, string | number> = {};
    const safePage = normalizePositiveInt(params.page);
    if (safePage !== undefined) {
      queryParams.page = safePage;
    }
    const safeLimit = normalizePositiveInt(params.limit);
    if (safeLimit !== undefined) {
      queryParams.limit = Math.min(safeLimit, MAX_MESSAGES_PAGE_SIZE);
    }
    if (
      params.category &&
      params.category !== 'ALL' &&
      isValidMessageCategoryFilter(params.category)
    ) {
      queryParams.category = params.category;
    }
    const cleanSearch = normalizeMessageSearch(params.search || '');
    if (cleanSearch) {
      queryParams.search = cleanSearch;
    }

    const response = await apiClient.get<ApiResponse<MessageListResponse>>(
      ENDPOINTS.MESSAGES.LIST,
      { params: queryParams }
    );
    return normalizeMessageListResponse(response.data?.data);
  },

  async getMessageDetail(id: string, userId: string): Promise<MessageConversationDetail> {
    if (useMock) return getMockMessageDetail(userId, id);

    const { data } = await apiClient.get<ApiResponse<MessageConversationDetail>>(
      ENDPOINTS.MESSAGES.DETAIL(id)
    );
    const detail = data?.data;
    const conversation = normalizeMessageConversationItem(detail?.conversation);

    if (!detail || conversation?.id !== id || !Array.isArray(detail.messages) ||
        !detail.messages.every(isMessageEntry)) {
      throw new Error('Dữ liệu cuộc trò chuyện không hợp lệ.');
    }
    return { ...detail, conversation };
  },

  async sendMessage(id: string, payload: SendMessagePayload, userId: string): Promise<MessageEntry> {
    if (useMock) return sendMockMessage(userId, id, payload);

    const url = ENDPOINTS.MESSAGES.SEND(id);
    const { text, file } = payload;
    if (file) {
      const form = new FormData();
      form.set('text', text);
      form.set('file', file);
      const { data } = await apiClient.postForm<ApiResponse<MessageEntry>>(url, form);
      return readSentMessage(data);
    }
    const { data } = await apiClient.post<ApiResponse<MessageEntry>>(url, { text });
    return readSentMessage(data);
  },
};

export default messagesApi;
