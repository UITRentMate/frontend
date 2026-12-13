import type {
  MessageCategoryCounts,
  MessageCategoryTabOption,
  MessageConversationItem,
  MessageEntry,
  SendMessagePayload,
  MessageFilterCategory,
} from './messages.types';

export interface MessagesBreadcrumbHeaderProps {
  isError?: boolean;
}

export interface MessagesErrorStateProps {
  variant: 'session' | 'fetch';
  isFetching?: boolean;
  hasActiveFilters?: boolean;
  onRetry?: () => void;
  onResetFilters?: () => void;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export interface MessagesFilterBarProps {
  searchQuery: string;
  categoryFilter: MessageFilterCategory;
  categoryTabs: readonly MessageCategoryTabOption[];
  categoryCounts: Partial<MessageCategoryCounts>;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (category: MessageFilterCategory) => void;
  onResetFilters: () => void;
}

export interface MessageConversationCardProps {
  conversation: MessageConversationItem;
}

export interface MessageDetailFeatureProps {
  id: string;
}

export interface MessageDetailSidebarProps {
  id: string;
}

export interface MessageTimelineProps {
  messages: MessageEntry[];
}

export interface SendConversationMessageInput {
  conversationId: string;
  payload: SendMessagePayload;
}

export interface MessageComposerProps {
  isSending: boolean;
  onSend: (payload: SendMessagePayload) => Promise<MessageEntry>;
}

export interface MessagesEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export interface MessagesPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}
