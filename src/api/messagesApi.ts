import { ENDPOINTS } from '@/api/endpoints';
import { MOCK_MESSAGES } from '@/api/messagesMockData';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';
import type { MessageListQueryParams, MessageListResponse } from '@/types/message.types';
import {
  MAX_MESSAGES_PAGE_SIZE,
  filterAndPaginateMessages,
  isValidMessageCategoryFilter,
  normalizeMessageListResponse,
  normalizeMessageSearch,
  normalizePositiveInt,
} from '@/utils/messageValidation';

const useMock = import.meta.env.DEV && import.meta.env.VITE_MESSAGES_MOCK === 'true';

/**
 * Messages API service for retrieving customer conversation threads.
 */
export const messagesApi = {
  /**
   * Fetches paginated conversation threads filtered by optional category and search query.
   */
  async getMessages(params: MessageListQueryParams = {}): Promise<MessageListResponse> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return filterAndPaginateMessages(MOCK_MESSAGES, params);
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
};

export default messagesApi;
