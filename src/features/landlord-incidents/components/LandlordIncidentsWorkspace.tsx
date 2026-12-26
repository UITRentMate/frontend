import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';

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

import { Button, EmptyState } from '@/components/ui';

import { LandlordIncidentDetailModal } from './LandlordIncidentDetailModal';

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

const PAGE_SIZE = 20;

export const LandlordIncidentsWorkspace: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketIdFromUrl = searchParams.get('ticketId');

  const [statusFilter, setStatusFilter] = useState<'ALL' | RepairTicketStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | RepairTicketPriority>('ALL');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const activeTicketId = ticketIdFromUrl;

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
    staleTime: 20_000,
  });

  const data = listQuery.data;
  const filteredItems = useMemo(
    () => filterRepairTicketsByKeyword(data?.items ?? [], keyword),
    [data?.items, keyword],
  );
  const totalPages = Math.max(1, data?.totalPages || 1);

  const handleOpenTicket = (ticketId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('ticketId', ticketId);
    setSearchParams(next);
  };

  const handleCloseModal = () => {
    if (ticketIdFromUrl) {
      const next = new URLSearchParams(searchParams);
      next.delete('ticketId');
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Quản lý Sự cố &amp; Sửa chữa
        </h1>
        <p className="text-xs text-text-muted">
          Tiếp nhận yêu cầu sửa chữa từ người thuê, cập nhật lịch hẹn, tải ảnh hoàn tất và hạch toán chi phí trực tiếp qua API.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm space-y-3">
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
                    : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300'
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
              placeholder="Lọc nhanh trên trang theo tiêu đề, mã phòng, khu trọ..."
              className="w-full rounded-lg border border-border-subtle pl-9 pr-3 py-2 text-xs"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as 'ALL' | RepairTicketPriority);
              setPage(1);
            }}
            className="rounded-lg border border-border-subtle px-3 py-2 text-xs"
          >
            <option value="ALL">Tất cả mức độ ưu tiên</option>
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
          <span>Chưa thể làm mới danh sách sự cố. Đang hiển thị dữ liệu cũ.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
        {listQuery.isLoading && !data ? (
          <p className="p-8 text-center text-sm text-text-muted">Đang tải danh sách sự cố...</p>
        ) : listQuery.isError && !data ? (
          <div className="p-6">
            <EmptyState
              title="Không thể tải danh sách sự cố"
              description={(listQuery.error as Error)?.message || 'Vui lòng thử lại.'}
              actionLabel="Thử lại"
              onAction={() => void listQuery.refetch()}
            />
          </div>
        ) : filteredItems.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">Chưa có phiếu sự cố phù hợp bộ lọc.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-slate-50 text-left text-text-muted">
                  <th className="py-3 px-4 font-semibold">Sự cố / Khu vực</th>
                  <th className="py-3 px-3 font-semibold">Ưu tiên</th>
                  <th className="py-3 px-3 font-semibold">Trạng thái</th>
                  <th className="py-3 px-3 font-semibold">Người báo / Ngày gửi</th>
                  <th className="py-3 px-4 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredItems.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-text-primary">{ticket.title}</p>
                      <p className="text-[11px] text-text-muted">
                        {ticket.room ? `Phòng ${ticket.room.roomCode}` : 'Khu vực chung'} · {ticket.property.name}
                      </p>
                      {ticket.canEscalateToComplaint && (
                        <span className="mt-1 inline-block rounded-pill border border-danger-border bg-danger-soft px-2 py-0.5 text-[10px] font-semibold text-danger">
                          Quá 72h chưa tiếp nhận
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-medium text-text-secondary">
                      {getRepairPriorityLabelVi(ticket.priority)}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[ticket.status]}`}>
                        {getRepairStatusLabelVi(ticket.status)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-text-muted">
                      <p className="text-text-primary font-medium">{ticket.createdBy.fullName}</p>
                      <p className="text-[11px]">{formatIctDateTime(ticket.createdAt)}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenTicket(ticket.id)}
                      >
                        Chi tiết / Xử lý
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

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

      <LandlordIncidentDetailModal ticketId={activeTicketId} onClose={handleCloseModal} />
    </div>
  );
};
