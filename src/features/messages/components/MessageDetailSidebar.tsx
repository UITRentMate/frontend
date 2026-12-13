import { useEffect, useState } from 'react';
import { Link, generatePath } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

import { ROUTES } from '@/routes/paths';
import {
  formatMessagePaginationRange,
  normalizeMessageSearch,
  normalizeNonNegativeInt,
} from '@/utils/messageValidation';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import { MESSAGES_PAGE_SIZE, MESSAGE_CATEGORY_TABS } from '../constants';
import { useMessages } from '../hooks';
import type { MessageDetailSidebarProps, MessageFilterCategory } from '../types';

export const MessageDetailSidebar = ({ id }: MessageDetailSidebarProps) => {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MessageFilterCategory>('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, isPlaceholderData, refetch } = useMessages({
    search,
    category,
    page,
    limit: MESSAGES_PAGE_SIZE,
  });
  const pagination = data && formatMessagePaginationRange(data.page, data.limit, data.total);
  const hasActiveFilters = Boolean(searchInput.trim()) || category !== 'ALL';

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(normalizeMessageSearch(searchInput));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!data || isPlaceholderData || !pagination) return;
    if (data.total === 0 && page !== 1) {
      setPage(1);
    } else if (data.total > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [data, isPlaceholderData, pagination, page]);

  const handleResetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('ALL');
    setPage(1);
  };

  return (
    <aside
      aria-label="Danh sách cuộc trò chuyện"
      className="hidden min-h-0 flex-col border-r border-brand-100 bg-brand-50/25 md:flex"
    >
      <div className="space-y-2 border-b border-brand-100 p-3 lg:p-4">
        <Input
          type="search"
          aria-label="Tìm cuộc trò chuyện"
          placeholder="Tìm cuộc trò chuyện..."
          className="placeholder:text-text-muted!"
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.currentTarget.value);
            setPage(1);
          }}
        />
        <div role="group" aria-label="Loại cuộc trò chuyện" className="flex flex-wrap gap-1">
          {MESSAGE_CATEGORY_TABS.map((tab) => (
            <Button
              key={tab.value}
              type="button"
              size="sm"
              variant={category === tab.value ? 'secondary' : 'ghost'}
              aria-pressed={category === tab.value}
              onClick={() => {
                setCategory(tab.value);
                setPage(1);
              }}
            >
              {tab.value === 'ROOM_TOUR' ? 'Lịch hẹn' : tab.label}
            </Button>
          ))}
        </div>
      </div>

      <div aria-busy={isFetching} className="min-h-0 flex-1 overflow-y-auto">
        {isLoading && <p role="status" className="p-4 text-sm text-text-muted">Đang tải hội thoại…</p>}
        {isError && (
          <div role="alert" className="space-y-2 p-4 text-sm text-text-secondary">
            <p>Chưa thể cập nhật danh sách.</p>
            <Button type="button" variant="outline" size="sm" isLoading={isFetching} onClick={() => void refetch()}>
              Thử lại
            </Button>
          </div>
        )}
        {data?.items.length === 0 && !isError && (
          <div className="space-y-2 p-4 text-sm text-text-secondary">
            <p>Không tìm thấy cuộc trò chuyện.</p>
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Xóa bộ lọc
              </Button>
            )}
          </div>
        )}
        <ul className={`divide-y divide-brand-100/70 transition-opacity ${data && isFetching ? 'opacity-60' : ''}`}>
          {data?.items.map((conversation) => {
            const isSelected = conversation.id === id;
            const unreadCount = normalizeNonNegativeInt(conversation.unreadCount) ?? 0;
            return (
              <li key={conversation.id}>
                <Link
                  to={generatePath(ROUTES.MESSAGE_DETAIL, { id: encodeURIComponent(conversation.id) })}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`flex gap-3 border-l-4 px-3 py-3.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 ${isSelected ? 'border-brand-500 bg-brand-50' : 'border-transparent hover:bg-brand-50'}`}
                >
                  <span className="relative shrink-0">
                    <span
                      aria-hidden="true"
                      className={`grid size-10 place-items-center rounded-pill text-sm font-bold ${isSelected ? 'bg-brand-500 text-surface-card' : conversation.avatarTone === 'info' ? 'bg-brand-200 text-brand-800' : 'bg-brand-100 text-brand-800'}`}
                    >
                      {conversation.participantInitials}
                    </span>
                    {unreadCount > 0 && (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-pill border-2 border-surface-card bg-danger"
                        />
                        <span className="sr-only">{unreadCount} tin nhắn chưa đọc</span>
                      </>
                    )}
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="text-sm font-bold text-text-primary">{conversation.participantName}</span>
                      <span className="text-xs font-medium text-text-muted">{conversation.lastMessageAt}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-text-secondary">
                      {conversation.categoryBadgeLabel && (
                        <span className="font-semibold text-settled-text">{conversation.categoryBadgeLabel}</span>
                      )}
                      {conversation.roomShortLabel && (
                        <span className="rounded-xs border border-brand-100 bg-surface-card px-1.5">
                          {conversation.roomShortLabel}
                        </span>
                      )}
                      {conversation.contractCode && (
                        <span className="before:mr-1.5 before:text-text-muted before:content-['·']">
                          {conversation.contractCode}
                        </span>
                      )}
                    </span>
                    <span
                      className={`block truncate text-xs ${
                        unreadCount > 0 ? 'font-medium text-text-primary' : 'text-text-muted'
                      }`}
                    >
                      {conversation.lastMessagePreview}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <nav aria-label="Phân trang hội thoại" className="flex items-center justify-between border-t border-brand-100 p-2">
          <Button type="button" size="sm" variant="ghost" aria-label="Trang trước" disabled={isFetching || pagination.safePage <= 1} onClick={() => setPage(pagination.safePage - 1)}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <span className="text-xs text-text-secondary">Trang {pagination.safePage}/{pagination.totalPages}</span>
          <Button type="button" size="sm" variant="ghost" aria-label="Trang sau" disabled={isFetching || pagination.safePage >= pagination.totalPages} onClick={() => setPage(pagination.safePage + 1)}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      )}
    </aside>
  );
};
