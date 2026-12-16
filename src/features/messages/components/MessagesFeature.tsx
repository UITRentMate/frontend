import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import {
  formatMessagePaginationRange,
  normalizeMessageSearch,
} from '@/utils/messageValidation';

import Button from '@/components/ui/Button';

import { MESSAGES_PAGE_SIZE, MESSAGE_CATEGORY_TABS } from '../constants';
import { useMessages } from '../hooks';
import { MessageConversationCard } from './MessageConversationCard';
import { MessagesBreadcrumbHeader } from './MessagesBreadcrumbHeader';
import { MessagesEmptyState } from './MessagesEmptyState';
import { MessagesErrorState } from './MessagesErrorState';
import { MessagesFilterBar } from './MessagesFilterBar';
import { MessagesListSkeleton } from './MessagesListSkeleton';
import { MessagesPagination } from './MessagesPagination';
import type { MessageFilterCategory } from '../types';

/**
 * Customer messages list container with debounced search, category filtering, pagination, and state views.
 */
export const MessagesFeature: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MessageFilterCategory>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const nextSearch = normalizeMessageSearch(searchInput);
    if (nextSearch === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(nextSearch);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    isSummaryError,
    isPlaceholderData,
    refetch,
  } = useMessages({
    page: currentPage,
    limit: MESSAGES_PAGE_SIZE,
    category: categoryFilter,
    search: debouncedSearch,
  });

  const safeLimit =
    data && Number.isFinite(data.limit) && data.limit >= 1
      ? Math.floor(data.limit)
      : MESSAGES_PAGE_SIZE;
  const paginationMeta = data
    ? formatMessagePaginationRange(data.page, safeLimit, data.total)
    : null;

  useEffect(() => {
    if (!data || isPlaceholderData || !paginationMeta) return;
    if (data.total === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (data.total > 0 && currentPage > paginationMeta.totalPages) {
      setCurrentPage(paginationMeta.totalPages);
    }
  }, [data, isPlaceholderData, paginationMeta, currentPage]);

  const hasActiveFilters = Boolean(searchInput.trim()) || categoryFilter !== 'ALL';
  const hasAppliedFilters = Boolean(debouncedSearch) || categoryFilter !== 'ALL';

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategoryFilter('ALL');
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!data || !paginationMeta) return;
    if (nextPage < 1 || nextPage > paginationMeta.totalPages || nextPage === currentPage) {
      return;
    }
    setCurrentPage(nextPage);
    scrollToTop();
  };

  if (isAuthLoading || (isLoading && !data)) {
    return <MessagesListSkeleton />;
  }

  if (!user?.id) {
    return (
      <MessagesErrorState
        variant="session"
        onNavigateLogin={() => navigate(ROUTES.LOGIN)}
        onNavigateHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  if (!data || (isError && isPlaceholderData)) {
    return (
      <MessagesErrorState
        variant="fetch"
        isFetching={isFetching}
        hasActiveFilters={hasAppliedFilters}
        onRetry={() => {
          void refetch();
        }}
        onResetFilters={handleResetFilters}
        onNavigateLogin={() => navigate(ROUTES.LOGIN)}
        onNavigateHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  const hasConnectionIssue = isError || isSummaryError;

  return (
    <div className="w-full flex flex-col gap-5">
      <MessagesBreadcrumbHeader isError={hasConnectionIssue} />

      {hasConnectionIssue && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới danh sách tin nhắn mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      <MessagesFilterBar
        searchQuery={searchInput}
        categoryFilter={categoryFilter}
        categoryTabs={MESSAGE_CATEGORY_TABS}
        categoryCounts={data.categoryCounts}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchInput}
        onCategoryChange={(nextCategory) => {
          setCategoryFilter(nextCategory);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
      />

      {data.items.length === 0 ? (
        <MessagesEmptyState
          hasActiveFilters={hasAppliedFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Danh sách cuộc trò chuyện"
          aria-busy={isFetching}
          className={`flex flex-col gap-3.5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {data.items.map((conversation) => (
            <MessageConversationCard
              key={conversation.id}
              conversation={conversation}
            />
          ))}
        </section>
      )}

      {data.total > safeLimit && (
        <MessagesPagination
          page={data.page}
          limit={safeLimit}
          total={data.total}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default MessagesFeature;
