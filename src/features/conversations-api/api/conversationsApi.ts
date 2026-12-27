import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import { assertUuid, mapContractApiError } from '@/utils/contractValidators';

import type {
  ConversationDetail,
  ConversationListData,
  ConversationListParams,
  ConversationMessage,
  ConversationSummary,
  DeleteConversationData,
  MarkReadData,
  MessageHistoryData,
  MessageHistoryParams,
  OpenConversationRequest,
  SendMessageInput,
} from '../types';
import {
  buildConversationListParams,
  buildMessageHistoryParams,
  validateOpenConversationPayload,
  validateSendMessageInput,
} from '../utils/validation';

const CONVERSATION_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  UNAUTHORIZED: 'Vui lòng đăng nhập để sử dụng kênh trò chuyện.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  NOT_FOUND: 'Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập.',
  CONVERSATION_CONTEXT_NOT_ELIGIBLE: 'Ngữ cảnh hiện tại chưa đủ điều kiện để mở hội thoại.',
  CONVERSATION_LOCKED: 'Cuộc trò chuyện đã bị khóa chỉ đọc do ngữ cảnh liên quan đã kết thúc.',
  CONVERSATION_STILL_ACTIVE: 'Chỉ có thể xóa cuộc trò chuyện đã bị khóa.',
  FILE_TOO_LARGE: 'Ảnh đính kèm vượt quá giới hạn tối đa 5MB.',
  UNSUPPORTED_MEDIA_TYPE: 'Chỉ hỗ trợ ảnh định dạng JPEG, PNG hoặc WebP.',
  INVALID_FILE_UPLOAD: 'Tệp ảnh đính kèm không hợp lệ.',
  CLOUDINARY_UPLOAD_FAILED: 'Tải ảnh lên thất bại. Vui lòng thử lại sau.',
  VALIDATION_ERROR: 'Dữ liệu trò chuyện không hợp lệ.',
};

export const conversationsApi = {
  async listConversations(
    params?: ConversationListParams,
    signal?: AbortSignal,
  ): Promise<ConversationListData> {
    const query = buildConversationListParams(params);
    try {
      const response = await apiClient.get<ConversationListData>(
        ENDPOINTS.CONVERSATIONS.LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể tải danh sách hội thoại.');
    }
  },

  async openConversation(payload: OpenConversationRequest): Promise<ConversationSummary> {
    const err = validateOpenConversationPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.post<ConversationSummary>(
        ENDPOINTS.CONVERSATIONS.OPEN,
        { relatedType: payload.relatedType, relatedId: payload.relatedId.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể mở cuộc trò chuyện.');
    }
  },

  async getConversationDetail(
    conversationId: string,
    params?: MessageHistoryParams,
    signal?: AbortSignal,
  ): Promise<ConversationDetail> {
    const id = assertUuid(conversationId, 'Mã hội thoại');
    const query = buildMessageHistoryParams(params);
    try {
      const response = await apiClient.get<ConversationDetail>(
        ENDPOINTS.CONVERSATIONS.DETAIL(id),
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể tải chi tiết hội thoại.');
    }
  },

  async deleteConversation(conversationId: string): Promise<DeleteConversationData> {
    const id = assertUuid(conversationId, 'Mã hội thoại');
    try {
      const response = await apiClient.delete<DeleteConversationData>(
        ENDPOINTS.CONVERSATIONS.DELETE(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể xóa cuộc trò chuyện.');
    }
  },

  async listMessages(
    conversationId: string,
    params?: MessageHistoryParams,
    signal?: AbortSignal,
  ): Promise<MessageHistoryData> {
    const id = assertUuid(conversationId, 'Mã hội thoại');
    const query = buildMessageHistoryParams(params);
    try {
      const response = await apiClient.get<MessageHistoryData>(
        ENDPOINTS.CONVERSATIONS.MESSAGES(id),
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể tải lịch sử tin nhắn.');
    }
  },

  async sendMessage(
    conversationId: string,
    input: SendMessageInput,
  ): Promise<ConversationMessage> {
    const id = assertUuid(conversationId, 'Mã hội thoại');
    const err = validateSendMessageInput(input);
    if (err) throw new Error(err);

    const text = (input.content ?? input.text ?? '').trim();

    try {
      if (input.file) {
        const formData = new FormData();
        if (text) formData.append('content', text);
        formData.append('file', input.file);
        const response = await apiClient.post<ConversationMessage>(
          ENDPOINTS.CONVERSATIONS.SEND_MESSAGE(id),
          formData,
          {
            headers: { 'Content-Type': undefined },
            timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          },
        );
        return response.data;
      }

      const response = await apiClient.post<ConversationMessage>(
        ENDPOINTS.CONVERSATIONS.SEND_MESSAGE(id),
        { content: text },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể gửi tin nhắn.');
    }
  },

  async markRead(conversationId: string): Promise<MarkReadData> {
    const id = assertUuid(conversationId, 'Mã hội thoại');
    try {
      const response = await apiClient.patch<MarkReadData>(
        ENDPOINTS.CONVERSATIONS.MARK_READ(id),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(error, CONVERSATION_ERROR_MESSAGES, 'Không thể đánh dấu đã đọc.');
    }
  },
};

export default conversationsApi;
