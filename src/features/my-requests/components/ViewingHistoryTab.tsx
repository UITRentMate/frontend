import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Phone, XCircle } from 'lucide-react';

import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastProvider';
import {
  useCancelViewingAppointment,
  useViewingAppointmentDetail,
  useViewingAppointments,
} from '@/features/viewing-appointments/hooks/useViewingAppointments';
import type { ViewingAppointmentListItemDTO } from '@/features/viewing-appointments/types';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

import type { ViewingFilterStatus, ViewingHistoryTabProps } from '../types';
import {
  canCancelViewingAppointment,
  formatVietnamDateTime,
  getViewingStatusMeta,
} from '../utils/myRequestsHelpers';
import { CancelViewingModal } from './CancelViewingModal';

const FILTER_OPTIONS: ReadonlyArray<{ value: ViewingFilterStatus; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'COMPLETED', label: 'Đã xem' },
  { value: 'CANCELLED', label: 'Đã hủy' },
  { value: 'REJECTED', label: 'Bị từ chối' },
];

const PAGE_SIZE = 10;

export function ViewingHistoryTab({ highlightId = '' }: ViewingHistoryTabProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState<ViewingFilterStatus>('ALL');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<ViewingAppointmentListItemDTO | null>(null);

  const listQuery = useViewingAppointments({
    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    page,
    pageSize: PAGE_SIZE,
  });
  const detailQuery = useViewingAppointmentDetail(
    isValidUuid(highlightId) ? highlightId : '',
  );
  const cancelMutation = useCancelViewingAppointment();

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = listQuery.data?.totalPages ?? 1;

  useEffect(() => {
    if (listQuery.isSuccess && totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [listQuery.isSuccess, totalPages, page]);

  const handleConfirmCancel = (reason: string) => {
    if (!cancelTarget) return;
    cancelMutation.mutate(
      { appointmentId: cancelTarget.appointmentId, payload: { reason } },
      {
        onSuccess: () => {
          toast.success(
            `Đã hủy lịch xem phòng ${cancelTarget.room?.roomCode ?? ''}.`.trim(),
          );
          if (items.length === 1 && page > 1) {
            setPage((prev) => Math.max(1, prev - 1));
          }
          setCancelTarget(null);
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Lọc lịch xem phòng theo trạng thái"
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
          <p className="text-xs text-muted tabular-nums">{total} lịch hẹn</p>
        )}
      </div>

      {highlightId && (!isValidUuid(highlightId) || detailQuery.isError) && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
        >
          {!isValidUuid(highlightId)
            ? 'Mã lịch hẹn trong đường dẫn không hợp lệ.'
            : 'Không tìm thấy lịch hẹn được liên kết hoặc bạn không có quyền xem.'}
        </p>
      )}

      {highlightId && detailQuery.data && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand/30 bg-[#FAFAFA] p-4">
          <div>
            <p className="text-xs font-semibold text-brand">Chi tiết lịch hẹn được liên kết</p>
            <p className="mt-1 text-sm font-semibold text-ink">
              Phòng {detailQuery.data.room?.roomCode ?? detailQuery.data.roomId.slice(0, 8)} —{' '}
              {detailQuery.data.room?.property?.name ?? 'Khu trọ RentMate'}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Trạng thái: {getViewingStatusMeta(detailQuery.data.status).label}
              {detailQuery.data.selectedSlot
                ? ` · Giờ hẹn: ${formatVietnamDateTime(detailQuery.data.selectedSlot.startAt)}`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={ROUTES.ROOM_DETAIL.replace(':id', detailQuery.data.roomId)}
              className="inline-flex min-h-8 items-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40"
            >
              Xem phòng
            </Link>
            {canCancelViewingAppointment(
              detailQuery.data.status,
              detailQuery.data.selectedSlot?.startAt,
            ) && (
              <button
                type="button"
                onClick={() => {
                  cancelMutation.reset();
                  setCancelTarget(detailQuery.data);
                }}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <XCircle className="size-3.5" aria-hidden="true" />
                Hủy lịch
              </button>
            )}
          </div>
        </div>
      )}

      {listQuery.isPending && <LoadingState label="Đang tải lịch sử xem phòng…" />}
      {listQuery.isError && (
        <ErrorState
          message="Không tải được lịch sử đặt lịch xem phòng."
          onAction={() => {
            void listQuery.refetch();
          }}
        />
      )}

      {listQuery.isSuccess && items.length === 0 && (
        <EmptyState
          title="Chưa có lịch hẹn xem phòng nào"
          message="Khi bạn đặt lịch xem phòng, toàn bộ khung giờ đề xuất và trạng thái xác nhận từ chủ trọ sẽ hiển thị tại đây."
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
            const statusMeta = getViewingStatusMeta(item.status);
            const isHighlighted = highlightId && item.appointmentId === highlightId;
            const roomCode = item.room?.roomCode ?? item.roomId.slice(0, 8);
            const propertyName = item.room?.property?.name ?? 'Khu trọ RentMate';
            const propertyAddress = item.room?.property?.address;
            const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', item.roomId);
            const canCancel = canCancelViewingAppointment(
              item.status,
              item.selectedSlot?.startAt,
            );

            return (
              <li
                key={item.appointmentId}
                className={`p-5 transition-colors ${isHighlighted ? 'bg-chip/50' : 'bg-white'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">
                        <Link to={roomDetailPath} className="hover:text-brand hover:underline">
                          Phòng {roomCode} · {propertyName}
                        </Link>
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    {propertyAddress && (
                      <p className="flex items-center gap-1.5 text-xs text-muted">
                        <MapPin className="size-3.5 shrink-0 text-soft" aria-hidden="true" />
                        <span>{propertyAddress}</span>
                      </p>
                    )}

                    <p className="text-[11px] text-soft tabular-nums">
                      Gửi lúc: {formatVietnamDateTime(item.createdAt)}
                      {item.contactPhone ? ` · Liên hệ: ${item.contactPhone}` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      to={roomDetailPath}
                      className="inline-flex min-h-8 items-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40"
                    >
                      Xem phòng
                    </Link>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => {
                          cancelMutation.reset();
                          setCancelTarget(item);
                        }}
                        className="inline-flex min-h-8 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <XCircle className="size-3.5" aria-hidden="true" />
                        Hủy lịch
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2 border-t border-zinc-100 pt-3 text-xs">
                  {item.selectedSlot ? (
                    <p className="flex items-center gap-1.5 font-medium text-ink tabular-nums">
                      <Calendar className="size-3.5 text-brand" aria-hidden="true" />
                      Khung giờ đã chốt:{' '}
                      <strong>{formatVietnamDateTime(item.selectedSlot.startAt)}</strong>
                    </p>
                  ) : (
                    item.proposedSlots.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-muted">Khung giờ đã đề xuất:</span>
                        {item.proposedSlots.map((slot) => (
                          <span
                            key={slot.id}
                            className="inline-flex items-center rounded-md border border-zinc-200 bg-[#FAFAFA] px-2 py-0.5 font-medium text-ink tabular-nums"
                          >
                            {formatVietnamDateTime(slot.startAt)}
                          </span>
                        ))}
                      </div>
                    )
                  )}

                  {item.contactPhone && (
                    <p className="inline-flex items-center gap-1.5 text-muted tabular-nums">
                      <Phone className="size-3.5 text-soft" aria-hidden="true" />
                      Số điện thoại đăng ký: {item.contactPhone}
                    </p>
                  )}

                  {item.note && (
                    <p className="text-muted">
                      Ghi chú: <span className="text-ink">{item.note}</span>
                    </p>
                  )}

                  {item.rejectionReason && (
                    <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                      <strong>Lý do chủ trọ từ chối:</strong> {item.rejectionReason}
                    </p>
                  )}

                  {item.cancellationReason && (
                    <p className="rounded-md border border-zinc-200 bg-[#FAFAFA] px-3 py-2 text-zinc-700">
                      <strong>Lý do hủy lịch:</strong> {item.cancellationReason}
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
          aria-label="Phân trang lịch xem phòng"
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

      {cancelTarget && (
        <CancelViewingModal
          appointment={cancelTarget}
          isSubmitting={cancelMutation.isPending}
          errorMessage={cancelMutation.error?.message ?? ''}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleConfirmCancel}
        />
      )}
    </div>
  );
}
