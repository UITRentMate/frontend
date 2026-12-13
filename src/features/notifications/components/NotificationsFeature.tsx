import { Bell, CheckCheck, ChevronRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { useUnreadNotificationsCount } from '@/hooks/useUnreadNotificationsCount';
import { ROUTES } from '@/routes/paths';
import type { NotificationItem } from '@/types/notification.types';

import { Button, EmptyState, Input } from '@/components/ui';

import { NOTIFICATIONS_PAGE_SIZE } from '../constants';
import { useNotificationsPage, useNotificationsSearch, useReadNotification } from '../hooks/useNotifications';
import { normalizeNotificationSearch } from '../utils/notificationDisplay';
import { NotificationRow } from './NotificationRow';

export const NotificationsFeature = () => {
  const navigate = useNavigate();
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id ?? '';
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');

  const search = normalizeNotificationSearch(searchText);
  const isSearching = Boolean(search);
  const allQuery = useNotificationsPage(userId, {
    page: unreadOnly || isSearching ? 1 : page,
    limit: NOTIFICATIONS_PAGE_SIZE,
  });
  const unreadQuery = useNotificationsPage(userId, {
    page, limit: NOTIFICATIONS_PAGE_SIZE, isRead: false,
  }, unreadOnly && !isSearching);
  const searchQuery = useNotificationsSearch(userId, search === debouncedSearch ? search : '', unreadOnly);
  const unreadCountQuery = useUnreadNotificationsCount();
  const mutation = useReadNotification(userId);
  const listQuery = unreadOnly ? unreadQuery : allQuery;
  const activeQuery = isSearching ? searchQuery : listQuery;
  const isDebouncing = isSearching && search !== debouncedSearch;
  const unreadCount = unreadCountQuery.data ?? allQuery.data?.unreadCount ?? unreadQuery.data?.unreadCount ?? 0;
  const total = (isSearching ? searchQuery.data?.length : listQuery.data?.total) ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / NOTIFICATIONS_PAGE_SIZE));
  const searchStart = (page - 1) * NOTIFICATIONS_PAGE_SIZE;
  const items = isSearching
    ? searchQuery.data?.slice(searchStart, searchStart + NOTIFICATIONS_PAGE_SIZE) ?? []
    : listQuery.data?.items ?? [];

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 280);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    if (activeQuery.data && !isDebouncing && page > pageCount) setPage(pageCount);
  }, [activeQuery.data, isDebouncing, page, pageCount]);

  const handleFilter = (nextUnreadOnly: boolean) => {
    setUnreadOnly(nextUnreadOnly);
    setPage(1);
    setNotice('');
  };

  const handleRead = (item: NotificationItem, destination?: string) => {
    setNotice('');
    if (destination) {
      mutation.mutate({ id: item.id }, { onSettled: () => navigate(destination) });
      return;
    }
    mutation.mutate(
      { id: item.id },
      { onSuccess: () => setNotice('Đã đánh dấu thông báo là đã đọc.') },
    );
  };

  const handleReadAll = () => {
    setNotice('');
    mutation.mutate({ all: true }, {
      onSuccess: () => setNotice('Đã đánh dấu tất cả thông báo là đã đọc.'),
    });
  };

  const pending = isAuthLoading || isDebouncing || activeQuery.isPending;
  const firstVisible = (page - 1) * NOTIFICATIONS_PAGE_SIZE + 1;
  const tabClass = 'inline-flex min-h-9 items-center gap-2 rounded-sm px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

  return (
    <div className="flex min-w-0 flex-col gap-4 pb-3">
      <header className="space-y-2 pb-2 sm:pb-3">
        <nav aria-label="Đường dẫn điều hướng">
          <ol className="flex items-center gap-1.5 text-xs text-text-muted">
            <li><Link to={ROUTES.PROFILE} className="hover:text-brand-500 hover:underline">Tài khoản</Link></li>
            <li aria-hidden="true"><ChevronRight className="size-3" /></li>
            <li aria-current="page" className="font-medium text-text-primary">Trung tâm thông báo</li>
          </ol>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[32px]">Thông báo</h1>
        <p className="text-sm text-text-muted">Cập nhật về phòng thuê, hợp đồng và các hoạt động liên quan.</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface-card p-2.5">
        <div role="group" aria-label="Lọc trạng thái thông báo" className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => handleFilter(false)} aria-pressed={!unreadOnly} className={`${tabClass} cursor-pointer ${unreadOnly ? 'text-brand-700 hover:bg-brand-50' : 'bg-brand-500 text-white'}`}>
            Tất cả
            {allQuery.data && <span className={`rounded-pill px-1.5 py-0.5 ${unreadOnly ? 'bg-brand-50' : 'bg-brand-700'}`}>{allQuery.data.total}</span>}
          </button>
          <button type="button" onClick={() => handleFilter(true)} aria-pressed={unreadOnly} className={`${tabClass} cursor-pointer ${unreadOnly ? 'bg-brand-500 text-white' : 'text-brand-700 hover:bg-brand-50'}`}>
            Chưa đọc <span className="rounded-pill bg-danger-soft px-1.5 py-0.5 font-bold text-danger">{unreadCount}</span>
          </button>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="min-w-40 flex-1 sm:w-64">
            <Input
              id="notification-search"
              type="search"
              aria-label="Tìm thông báo"
              value={searchText}
              maxLength={100}
              placeholder="Tìm thông báo..."
              leftIcon={<Search className="size-4 text-brand-500" aria-hidden="true" />}
              className="min-h-9 bg-canvas!"
              onChange={(event) => {
                setSearchText(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Button
            type="button" variant="ghost" size="sm"
            isLoading={mutation.isPending && Boolean(mutation.variables && 'all' in mutation.variables)}
            disabled={!unreadCount || mutation.isPending}
            onClick={handleReadAll}
            className="min-h-9 gap-1.5 border border-border-subtle text-brand-700! cursor-pointer"
          >
            <CheckCheck className="size-4" aria-hidden="true" /> Đánh dấu tất cả đã đọc
          </Button>
        </div>
      </div>

      {notice && <p role="status" className="rounded-sm border border-success-border bg-success-soft p-3 text-sm text-secondary-700">{notice}</p>}
      {mutation.error && <p role="alert" className="rounded-sm border border-danger-border bg-danger-soft p-3 text-sm text-text-primary">{mutation.error.message || 'Không thể cập nhật thông báo. Vui lòng thử lại.'}</p>}
      {!pending && activeQuery.isError && activeQuery.data && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-warning-border bg-warning-soft p-3 text-sm text-text-primary">
          <span>Không thể làm mới danh sách thông báo. Dữ liệu hiển thị có thể chưa mới nhất.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void activeQuery.refetch()}>
            Thử tải lại
          </Button>
        </div>
      )}

      {pending ? (
        <div role="status" className="space-y-2 rounded-lg border border-border-subtle bg-surface-card p-3">
          <span className="sr-only">Đang tải thông báo...</span>
          {[0, 1, 2].map((item) => <div key={item} aria-hidden="true" className="h-20 animate-pulse rounded-sm bg-canvas" />)}
        </div>
      ) : activeQuery.isError && !activeQuery.data ? (
        <div role="alert">
          <EmptyState title="Không thể tải thông báo" description="Vui lòng thử tải lại." actionLabel="Thử tải lại" onAction={() => void activeQuery.refetch()} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" aria-hidden="true" />}
          title={isSearching ? 'Không tìm thấy thông báo' : unreadOnly ? 'Bạn đã đọc hết thông báo' : 'Chưa có thông báo'}
          description={isSearching ? 'Thử tìm bằng tiêu đề, loại thông báo hoặc mã phòng.' : undefined}
          actionLabel={isSearching ? 'Xóa tìm kiếm' : undefined}
          onAction={isSearching ? () => {
            setSearchText('');
            setDebouncedSearch('');
            setPage(1);
          } : undefined}
        />
      ) : (
        <ul aria-label="Danh sách thông báo" className="divide-y divide-border-subtle overflow-hidden rounded-lg border border-border-subtle">
          {items.map((item) => <NotificationRow key={item.id} item={item} isBusy={mutation.isPending} onRead={handleRead} />)}
        </ul>
      )}

      {!pending && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-3 text-xs text-text-muted">
          <span>Đang hiển thị {page === 1 ? items.length : `${firstVisible}–${firstVisible + items.length - 1}`} trên {total} thông báo</span>
          {pageCount > 1 && (
            <nav aria-label="Phân trang thông báo" className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Trước</Button>
              <span aria-current="page">{page}/{pageCount}</span>
              <Button type="button" variant="outline" size="sm" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Sau</Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
};
