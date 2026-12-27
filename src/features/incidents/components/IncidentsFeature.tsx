import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';

import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import type {
  RepairTicketPriority,
  RepairTicketStatus,
} from '@/features/repair-tickets/types';
import {
  filterRepairTicketsByKeyword,
  formatIctDateTime,
  getRepairPriorityLabelVi,
  getRepairStatusLabelVi,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { Button, EmptyState } from '@/components/ui';

const STATUS_TABS: ReadonlyArray<{ value: 'ALL' | RepairTicketStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'OPEN', label: 'Chờ tiếp nhận' },
  { value: 'IN_PROGRESS', label: 'Đang xử lý' },
  { value: 'AWAITING_CONFIRMATION', label: 'Chờ nghiệm thu' },
  { value: 'CLOSED', label: 'Đã đóng' },
];

const STATUS_BADGE_CLASSES: Readonly<Record<RepairTicketStatus, string>> = {
  OPEN: 'border-warning-border bg-warning-soft text-warning-text',
  IN_PROGRESS: 'border-brand-200 bg-brand-50 text-brand-700',
  AWAITING_CONFIRMATION: 'border-indigo-200 bg-indigo-50 text-brand-700',
  CLOSED: 'border-border-subtle bg-surface-muted text-text-secondary',
};

const PRIORITY_BADGE_CLASSES: Readonly<Record<RepairTicketPriority, string>> = {
  LOW: 'border-border-subtle bg-surface-muted text-text-secondary',
  MEDIUM: 'border-brand-200 bg-brand-50 text-brand-700',
  HIGH: 'border-warning-border bg-warning-soft text-warning-text',
  URGENT: 'border-danger-border bg-danger-soft text-danger',
};

const PAGE_SIZE = 20;

export const IncidentsFeature: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const [statusFilter, setStatusFilter] = useState<'ALL' | RepairTicketStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | RepairTicketPriority>('ALL');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
      ...(priorityFilter !== 'ALL' ? { priority: priorityFilter } : {}),
    }),
    [page, statusFilter, priorityFilter],
  );

  const listQuery = useQuery({
    queryKey: repairTicketKeys.list(userId, queryParams),
    queryFn: ({ signal }) => repairTicketsApi.list(queryParams, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const data = listQuery.data;
  const filteredItems = useMemo(
    () => filterRepairTicketsByKeyword(data?.items ?? [], keyword),
    [data?.items, keyword],
  );

  const totalPages = Math.max(1, data?.totalPages || 1);

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary">
            Sự cố &amp; Sửa chữa
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            Theo dõi tiến độ xử lý sự cố trong phòng hoặc khu vực chung, nghiệm thu và khiếu nại quá hạn 72 giờ.
          </p>
        </div>
        <Link
          to={ROUTES.INCIDENT_REPORT}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Báo sự cố mới
        </Link>
      </header>

      <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`rounded-pill border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-border-subtle bg-surface-card text-text-secondary hover:border-brand-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Lọc trên trang theo tiêu đề, mã phòng, khu trọ..."
              aria-label="Tìm kiếm sự cố"
              className="w-full rounded-lg border border-border-subtle bg-surface-card pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as 'ALL' | RepairTicketPriority);
              setPage(1);
            }}
            aria-label="Lọc theo mức độ ưu tiên"
            className="rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">Mọi mức độ ưu tiên</option>
            <option value="URGENT">Khẩn cấp</option>
            <option value="HIGH">Cao</option>
            <option value="MEDIUM">Trung bình</option>
            <option value="LOW">Thấp</option>
          </select>
        </div>
      </section>

      {listQuery.isError && data && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-border bg-warning-soft p-3 text-xs font-medium text-text-primary"
        >
          <span>Chưa thể làm mới danh sách sự cố mới nhất. Đang hiển thị dữ liệu đã tải.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {listQuery.isLoading && !data ? (
        <div className="space-y-3" role="status">
          <div className="h-24 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />
          <div className="h-24 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />
        </div>
      ) : listQuery.isError && !data ? (
        <EmptyState
          title="Không thể tải danh sách sự cố"
          description={(listQuery.error as Error)?.message || 'Vui lòng kiểm tra kết nối và thử lại.'}
          actionLabel="Thử lại"
          onAction={() => void listQuery.refetch()}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="Chưa có phiếu sự cố nào"
          description={
            keyword.trim() || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
              ? 'Không có sự cố phù hợp bộ lọc hiện tại.'
              : 'Khi gặp sự cố điện nước hoặc hư hỏng, hãy gửi báo cáo để chủ trọ xử lý.'
          }
          actionLabel={keyword.trim() || statusFilter !== 'ALL' || priorityFilter !== 'ALL' ? 'Xóa bộ lọc' : 'Báo sự cố mới'}
          onAction={() => {
            if (keyword.trim() || statusFilter !== 'ALL' || priorityFilter !== 'ALL') {
              setKeyword('');
              setStatusFilter('ALL');
              setPriorityFilter('ALL');
              setPage(1);
            }
          }}
          actionElement={
            !keyword.trim() && statusFilter === 'ALL' && priorityFilter === 'ALL' ? (
              <Link
                to={ROUTES.INCIDENT_REPORT}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Báo sự cố mới
              </Link>
            ) : undefined
          }
        />
      ) : (
        <section
          aria-label="Danh sách phiếu sự cố"
          aria-busy={listQuery.isFetching}
          className={`space-y-3 transition-opacity ${listQuery.isFetching ? 'opacity-60' : ''}`}
        >
          {filteredItems.map((ticket) => (
            <article
              key={ticket.id}
              className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={ROUTES.INCIDENT_DETAIL.replace(':id', encodeURIComponent(ticket.id))}
                    className="font-heading text-sm sm:text-base font-bold text-text-primary hover:text-brand-600 hover:underline"
                  >
                    {ticket.title}
                  </Link>
                  <span className={`rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[ticket.status]}`}>
                    {getRepairStatusLabelVi(ticket.status)}
                  </span>
                  <span className={`rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE_CLASSES[ticket.priority]}`}>
                    {getRepairPriorityLabelVi(ticket.priority)}
                  </span>
                  {ticket.canEscalateToComplaint && (
                    <span className="rounded-pill border border-danger-border bg-danger-soft px-2 py-0.5 text-[11px] font-semibold text-danger">
                      Quá hạn 72h · Có thể khiếu nại
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span>
                    {ticket.room ? `Phòng ${ticket.room.roomCode}` : 'Khu vực chung'} · {ticket.property.name}
                  </span>
                  <span>Tạo lúc: {formatIctDateTime(ticket.createdAt)}</span>
                  {ticket.autoCloseAt && (
                    <span className="text-brand-700 font-medium">
                      Tự động đóng: {formatIctDateTime(ticket.autoCloseAt)}
                    </span>
                  )}
                </div>
              </div>

              <Link
                to={ROUTES.INCIDENT_DETAIL.replace(':id', encodeURIComponent(ticket.id))}
                className="shrink-0 inline-flex items-center justify-center rounded-lg border border-border-subtle px-3.5 py-2 text-xs font-semibold text-text-primary hover:border-brand-400 hover:text-brand-700"
              >
                Xem chi tiết
              </Link>
            </article>
          ))}
        </section>
      )}

      {data && data.total > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-3 text-xs">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Trang trước
          </Button>
          <span className="text-text-muted">
            Trang {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
};

export default IncidentsFeature;
