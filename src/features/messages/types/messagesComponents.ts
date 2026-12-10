import type {
  MessageCategoryCounts,
  MessageCategoryTabOption,
  MessageConversationItem,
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

export interface MessagesFeatureProps {
  onOpenConversation?: (conversation: MessageConversationItem) => void;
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
  onOpenConversation: (conversation: MessageConversationItem) => void;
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
