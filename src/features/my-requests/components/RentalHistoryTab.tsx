import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, FileText, MapPin } from 'lucide-react';

import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import {
  useRentalRequestDetail,
  useRentalRequests,
} from '@/features/rental-requests/hooks/useRentalRequests';
import { formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

import type { RentalFilterStatus, RentalHistoryTabProps } from '../types';
import {
  formatIsoDateVi,
  formatVietnamDateTime,
  getRentalStatusMeta,
} from '../utils/myRequestsHelpers';

const FILTER_OPTIONS: ReadonlyArray<{ value: RentalFilterStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Bị từ chối' },
];

const PAGE_SIZE = 10;

export function RentalHistoryTab({ highlightId = '' }: RentalHistoryTabProps) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<RentalFilterStatus>('ALL');
  const [page, setPage] = useState(1);

  const listQuery = useRentalRequests({
    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    page,
    pageSize: PAGE_SIZE,
  });
  const detailQuery = useRentalRequestDetail(
    isValidUuid(highlightId) ? highlightId : '',
  );

  const items = listQuery.data?.items ?? [];
  const totalItems = listQuery.data?.totalItems ?? 0;
  const totalPages = listQuery.data?.totalPages ?? 1;

  useEffect(() => {
    if (listQuery.isSuccess && totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [listQuery.isSuccess, totalPages, page]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Lọc yêu cầu thuê theo trạng thái"
          className="flex flex-wrap gap-1.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(option.value);
                  setPage(1);
                }}
                className={`inline-flex min-h-8 items-center rounded-md border px-3 text-xs font-medium transition ${
                  active
                    ? 'border-brand bg-brand text-white'
                    : 'border-zinc-200 bg-white text-ink hover:border-brand/40'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {listQuery.isSuccess && (
          <p className="text-xs text-muted tabular-nums">{totalItems} yêu cầu</p>
        )}
      </div>

      {highlightId && (!isValidUuid(highlightId) || detailQuery.isError) && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
        >
          {!isValidUuid(highlightId)
            ? 'Mã yêu cầu thuê trong đường dẫn không hợp lệ.'
            : 'Không tìm thấy yêu cầu thuê được liên kết hoặc bạn không có quyền xem.'}
        </p>
      )}

      {highlightId && detailQuery.data && (
        <div className="rounded-lg border border-brand/30 bg-[#FAFAFA] p-4">
          <p className="text-xs font-semibold text-brand">Chi tiết yêu cầu thuê được liên kết</p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-ink">
              Phòng {detailQuery.data.room.roomCode} — {detailQuery.data.room.property.name}
            </p>
            <span className="text-xs font-semibold text-brand tabular-nums">
              {formatVnd(detailQuery.data.room.monthlyRent)}/tháng
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="size-3.5 shrink-0 text-soft" aria-hidden="true" />
            {detailQuery.data.room.property.address}
          </p>
        </div>
      )}

      {listQuery.isPending && <LoadingState label="Đang tải lịch sử yêu cầu thuê…" />}
      {listQuery.isError && (
        <ErrorState
          message="Không tải được lịch sử yêu cầu thuê phòng."
          onAction={() => {
            void listQuery.refetch();
          }}
        />
      )}

      {listQuery.isSuccess && items.length === 0 && (
        <EmptyState
          title="Chưa có yêu cầu thuê phòng nào"
          message="Khi bạn gửi yêu cầu thuê, trạng thái duyệt từ chủ trọ, lý do từ chối và liên kết hợp đồng sẽ hiển thị tại đây."
          actionLabel={statusFilter === 'ALL' ? 'Tìm phòng ngay' : 'Xem tất cả trạng thái'}
          onAction={() => {
            if (statusFilter === 'ALL') {
              navigate(ROUTES.ROOMS);
              return;
            }
            setStatusFilter('ALL');
            setPage(1);
          }}
        />
      )}

      {listQuery.isSuccess && items.length > 0 && (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {items.map((item) => {
            const statusMeta = getRentalStatusMeta(item.status);
            const requestId = item.rentalRequestId || item.id;
            const isHighlighted = highlightId && requestId === highlightId;
            const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', item.roomId);

            return (
              <li
                key={requestId}
                className={`p-5 transition-colors ${isHighlighted ? 'bg-chip/50' : 'bg-white'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">
                        <Link to={roomDetailPath} className="hover:text-brand hover:underline">
                          Phòng {item.room.roomCode} · {item.room.property.name}
                        </Link>
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <p className="text-[11px] text-soft tabular-nums">
                      Gửi lúc: {formatVietnamDateTime(item.createdAt)}
                      {item.reviewedAt
                        ? ` · Phản hồi: ${formatVietnamDateTime(item.reviewedAt)}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      to={roomDetailPath}
                      className="inline-flex min-h-8 items-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40"
                    >
                      Xem phòng
                    </Link>
                    {item.status === 'APPROVED' && (
                      <Link
                        to={ROUTES.CONTRACTS}
                        className="inline-flex min-h-8 items-center gap-1 rounded-md bg-brand px-3 text-xs font-semibold text-white transition hover:bg-[#14229c]"
                      >
                        <FileText className="size-3.5" aria-hidden="true" />
                        Xem hợp đồng
                      </Link>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2 border-t border-zinc-100 pt-3 text-xs">
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="size-3.5 text-brand" aria-hidden="true" />
                      Ngày dự kiến vào ở:{' '}
                      <strong className="text-ink">{formatIsoDateVi(item.desiredMoveInDate)}</strong>
                    </span>
                    {item.durationMonths && (
                      <span className="tabular-nums">
                        Thời hạn dự kiến: <strong className="text-ink">{item.durationMonths} tháng</strong>
                      </span>
                    )}
                  </div>

                  {item.message && (
                    <p className="text-muted">
                      Lời nhắn đã gửi: <span className="text-ink">{item.message}</span>
                    </p>
                  )}

                  {item.status === 'APPROVED' && (
                    <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
                      Yêu cầu đã được chủ trọ duyệt. Vui lòng kiểm tra mục Hợp đồng để xác nhận
                      điều khoản và hoàn tất tiền cọc trong thời hạn giữ chỗ.
                    </p>
                  )}

                  {item.rejectionReason && (
                    <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                      <strong>Lý do từ chối:</strong> {item.rejectionReason}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {listQuery.isSuccess && totalPages > 1 && (
        <nav
          aria-label="Phân trang yêu cầu thuê"
          className="flex items-center justify-between border-t border-zinc-200 pt-4 text-xs"
        >
          <span className="text-muted tabular-nums">
            Trang <strong className="text-ink">{page}</strong> / {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              Trước
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              Sau
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
