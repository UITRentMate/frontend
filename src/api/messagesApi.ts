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

function normalizeMessageEntry(value: unknown): MessageEntry | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const record = value as Partial<MessageEntry>;
  if (typeof record.id !== 'string' || !record.id.trim()) {
    return null;
  }
  if (record.direction !== 'incoming' && record.direction !== 'outgoing') {
    return null;
  }
  if (typeof record.sentAt !== 'string' || !record.sentAt.trim()) {
    return null;
  }

  let attachment: MessageEntry['attachment'];
  if (record.attachment !== undefined && record.attachment !== null) {
    if (typeof record.attachment !== 'object' || Array.isArray(record.attachment)) {
      return null;
    }
    const rawAttachment = record.attachment as Partial<NonNullable<MessageEntry['attachment']>>;
    if (
      typeof rawAttachment.name !== 'string' ||
      !rawAttachment.name.trim() ||
      typeof rawAttachment.url !== 'string' ||
      !rawAttachment.url.trim()
    ) {
      return null;
    }
    attachment = {
      name: rawAttachment.name.trim(),
      url: rawAttachment.url.trim(),
    };
  }

  let text: string;
  if (typeof record.text === 'string') {
    text = record.text;
  } else if ((record.text === null || record.text === undefined) && attachment) {
    text = '';
  } else {
    return null;
  }

  return {
    id: record.id.trim(),
    direction: record.direction,
    text,
    sentAt: record.sentAt.trim(),
    ...(attachment ? { attachment } : {}),
  };
}

function readSentMessage(response: ApiResponse<MessageEntry> | undefined): MessageEntry {
  const entry = normalizeMessageEntry(response?.data);
  if (!entry) {
    throw new Error('Dữ liệu tin nhắn không hợp lệ.');
  }
  return entry;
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

    if (!detail || conversation?.id !== id || !Array.isArray(detail.messages)) {
      throw new Error('Dữ liệu cuộc trò chuyện không hợp lệ.');
    }

    const normalizedMessages: MessageEntry[] = [];
    for (const rawMessage of detail.messages) {
      const entry = normalizeMessageEntry(rawMessage);
      if (!entry) {
        throw new Error('Dữ liệu cuộc trò chuyện không hợp lệ.');
      }
      normalizedMessages.push(entry);
    }

    return {
      ...detail,
      conversation,
      participantRoleLabel:
        typeof detail.participantRoleLabel === 'string' && detail.participantRoleLabel.trim()
          ? detail.participantRoleLabel.trim()
          : undefined,
      roomId:
        typeof detail.roomId === 'string' && detail.roomId.trim()
          ? detail.roomId.trim()
          : undefined,
      roomLinkLabel:
        typeof detail.roomLinkLabel === 'string' && detail.roomLinkLabel.trim()
          ? detail.roomLinkLabel.trim()
          : undefined,
      incidentCode:
        typeof detail.incidentCode === 'string' && detail.incidentCode.trim()
          ? detail.incidentCode.trim()
          : undefined,
      messages: normalizedMessages,
    };
  },

  async sendMessage(id: string, payload: SendMessagePayload, userId: string): Promise<MessageEntry> {
    const text = typeof payload.text === 'string' ? payload.text.trim() : '';
    const file = payload.file;
    if (!text && !file) {
      throw new Error('Vui lòng nhập nội dung hoặc chọn tệp đính kèm.');
    }

    const sanitizedPayload: SendMessagePayload = { text, ...(file ? { file } : {}) };
    if (useMock) return sendMockMessage(userId, id, sanitizedPayload);

    const url = ENDPOINTS.MESSAGES.SEND(id);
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
