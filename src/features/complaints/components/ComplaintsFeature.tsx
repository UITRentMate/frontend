import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';

import { complaintsManagementApi } from '@/features/complaints-management/api/complaintsManagementApi';
import { complaintsManagementKeys } from '@/features/complaints-management/hooks/complaintsManagementKeys';
import type {
  ComplaintReasonCode,
  ManagedComplaintStatus,
} from '@/features/complaints-management/types';
import {
  formatIctDateTime,
  getComplaintReasonLabelVi,
  getComplaintStatusLabelVi,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { Button, EmptyState } from '@/components/ui';

import { CreateComplaintModal } from './CreateComplaintModal';

const STATUS_TABS: ReadonlyArray<{ value: 'ALL' | ManagedComplaintStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'SUBMITTED', label: 'Đã gửi' },
  { value: 'INVESTIGATING', label: 'Đang xác minh' },
  { value: 'NEED_MORE_INFO', label: 'Cần bổ sung bằng chứng' },
  { value: 'RESOLVED', label: 'Đã giải quyết' },
  { value: 'REJECTED', label: 'Đã từ chối' },
];

const STATUS_BADGE_CLASSES: Readonly<Record<ManagedComplaintStatus, string>> = {
  SUBMITTED: 'border-brand-200 bg-brand-50 text-brand-700',
  INVESTIGATING: 'border-indigo-200 bg-indigo-50 text-brand-700',
  NEED_MORE_INFO: 'border-warning-border bg-warning-soft text-warning-text',
  RESOLVED: 'border-success-border bg-success-soft text-success-text',
  REJECTED: 'border-danger-border bg-danger-soft text-danger',
};

const VALID_REASONS = new Set<string>([
  'UNRESOLVED_REPAIR_72H',
  'LIQUIDATION_DISPUTE',
  'FRAUD',
  'ILLEGAL_PRICE_CHANGE',
  'PROPERTY_MISREPRESENTATION',
  'OTHER',
]);

const PAGE_SIZE = 20;

export const ComplaintsFeature: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ManagedComplaintStatus>('ALL');
  const [keywordInput, setKeywordInput] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [page, setPage] = useState(1);

  const shouldAutoOpen = searchParams.get('create') === '1';
  const initOriginTicketId = searchParams.get('originTicketId') ?? '';
  const initContractId = searchParams.get('contractId') ?? '';
  const rawReason = searchParams.get('reason') ?? 'OTHER';
  const initReason: ComplaintReasonCode = VALID_REASONS.has(rawReason)
    ? (rawReason as ComplaintReasonCode)
    : 'OTHER';

  const [createOpen, setCreateOpen] = useState(shouldAutoOpen);

  useEffect(() => {
    if (shouldAutoOpen) {
      setCreateOpen(true);
    }
  }, [shouldAutoOpen]);

  useEffect(() => {
    const trimmed = keywordInput.trim();
    if (trimmed === debouncedKeyword) return;
    const timer = window.setTimeout(() => {
      setDebouncedKeyword(trimmed);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [keywordInput, debouncedKeyword]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
      ...(debouncedKeyword ? { keyword: debouncedKeyword } : {}),
    }),
    [page, statusFilter, debouncedKeyword],
  );

  const listQuery = useQuery({
    queryKey: complaintsManagementKeys.list(userId, queryParams),
    queryFn: ({ signal }) => complaintsManagementApi.list(queryParams, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const data = listQuery.data;
  const totalPages = Math.max(1, data?.totalPages || 1);

  const handleCloseCreate = () => {
    setCreateOpen(false);
    if (searchParams.has('create') || searchParams.has('originTicketId') || searchParams.has('contractId') || searchParams.has('reason')) {
      const next = new URLSearchParams(searchParams);
      next.delete('create');
      next.delete('originTicketId');
      next.delete('contractId');
      next.delete('reason');
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary">
            Khiếu nại &amp; Tranh chấp
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            Gửi khiếu nại lên quản trị viên, theo dõi quá trình xác minh và bổ sung bằng chứng.
          </p>
        </div>
        <Button type="button" variant="primary" size="md" className="gap-1.5" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          Gửi khiếu nại mới
        </Button>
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

        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            maxLength={100}
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Tìm theo tiêu đề khiếu nại..."
            aria-label="Tìm kiếm khiếu nại"
            className="w-full rounded-lg border border-border-subtle bg-surface-card pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
      </section>

      {listQuery.isError && data && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-border bg-warning-soft p-3 text-xs font-medium text-text-primary"
        >
          <span>Chưa thể làm mới danh sách khiếu nại mới nhất. Đang hiển thị dữ liệu cũ.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {listQuery.isLoading && !data ? (
        <div className="h-40 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />
      ) : listQuery.isError && !data ? (
        <EmptyState
          title="Không thể tải danh sách khiếu nại"
          description={(listQuery.error as Error)?.message || 'Vui lòng thử lại.'}
          actionLabel="Thử lại"
          onAction={() => void listQuery.refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Chưa có khiếu nại nào"
          description="Khi gặp vấn đề tranh chấp hợp đồng, sự cố quá 72 giờ hoặc tin đăng sai thực tế, bạn có thể gửi khiếu nại mới."
          actionLabel="Gửi khiếu nại mới"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <section
          aria-label="Danh sách khiếu nại"
          aria-busy={listQuery.isFetching}
          className={`space-y-3 transition-opacity ${listQuery.isFetching ? 'opacity-60' : ''}`}
        >
          {data.items.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={ROUTES.COMPLAINT_DETAIL_BY_ID.replace(':id', encodeURIComponent(item.id))}
                    className="font-heading text-sm sm:text-base font-bold text-text-primary hover:text-brand-600 hover:underline"
                  >
                    {item.subject}
                  </Link>
                  <span className={`rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[item.status]}`}>
                    {getComplaintStatusLabelVi(item.status)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span>{getComplaintReasonLabelVi(item.reason)}</span>
                  {item.targetRoom && (
                    <span>
                      Phòng {item.targetRoom.roomCode} · {item.targetRoom.property.name}
                    </span>
                  )}
                  <span>Gửi lúc: {formatIctDateTime(item.createdAt)}</span>
                </div>
              </div>
              <Link
                to={ROUTES.COMPLAINT_DETAIL_BY_ID.replace(':id', encodeURIComponent(item.id))}
                className="shrink-0 inline-flex items-center justify-center rounded-lg border border-border-subtle px-3.5 py-2 text-xs font-semibold text-text-primary hover:border-brand-400"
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

      <CreateComplaintModal
        open={createOpen}
        initialOriginTicketId={initOriginTicketId}
        initialContractId={initContractId}
        initialReason={initReason}
        onClose={handleCloseCreate}
        onCreated={(id) => {
          setCreateOpen(false);
          navigate(ROUTES.COMPLAINT_DETAIL_BY_ID.replace(':id', encodeURIComponent(id)), {
            replace: true,
          });
        }}
      />
    </div>
  );
};

export default ComplaintsFeature;
