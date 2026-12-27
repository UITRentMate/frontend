import { Link } from 'react-router-dom';
import { Calendar, FileText, MessageSquare } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import type { RoomPricingCardProps } from '../types';

export function RoomPricingCard({
  room,
  onOpenChat,
  onOpenScheduleTour,
}: RoomPricingCardProps) {
  const { user, isAuthenticated } = useAuth();
  const isNonTenant = isAuthenticated && user?.role !== 'tenant';
  const canRequest = room.status === 'available' && !isNonTenant;
  const schedulePath = ROUTES.ROOM_SCHEDULE_TOUR.replace(':id', room.id);
  const rentalRequestPath = ROUTES.ROOM_RENTAL_REQUEST.replace(':id', room.id);
  const messagePath = `${ROUTES.MESSAGES}?roomId=${encodeURIComponent(room.id)}`;

  const summaryRows: [string, string][] = [
    ['Thời gian dọn vào', room.moveInTimeLabel ?? 'Chuyển vào ngay'],
    ['Hợp đồng', room.contractDurationLabel ?? 'Ký điện tử từ 6 - 12 tháng'],
    ['Thanh toán', room.paymentCycleLabel ?? 'Đầu mỗi tháng (1 - 5)'],
  ];

  return (
    <aside className="rounded-xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[28px] leading-9 font-bold tracking-tight text-ink tabular-nums">
          {formatVnd(room.priceVnd)}
        </span>
        <span className="text-sm font-normal text-muted">/tháng</span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
        <span>Tiền đặt cọc</span>
        <strong className="font-semibold text-ink tabular-nums">
          {formatVnd(room.depositVnd)}
          {room.priceVnd > 0
            ? ` (${Number((room.depositVnd / room.priceVnd).toFixed(1))} tháng)`
            : ''}
        </strong>
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs font-medium text-ink">
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${
            canRequest ? 'bg-emerald-500' : 'bg-amber-500'
          }`}
        />
        <span>
          {room.status !== 'available'
            ? 'Tạm dừng nhận yêu cầu mới'
            : isNonTenant
              ? 'Chỉ tài khoản Người thuê mới có thể đặt lịch hoặc gửi yêu cầu thuê'
              : 'Còn trống — sẵn sàng nhận khách'}
        </span>
      </p>

      <dl className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 text-xs">
        {summaryRows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-2 py-2.5">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-2.5">
        {canRequest ? (
          <>
            {onOpenScheduleTour ? (
              <button
                type="button"
                onClick={onOpenScheduleTour}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14229c]"
              >
                <Calendar className="size-4" aria-hidden="true" />
                Đặt lịch xem phòng
              </button>
            ) : (
              <Link
                to={schedulePath}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14229c]"
              >
                <Calendar className="size-4" aria-hidden="true" />
                Đặt lịch xem phòng
              </Link>
            )}
            <Link
              to={rentalRequestPath}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <FileText className="size-4" aria-hidden="true" />
              Gửi yêu cầu thuê
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled
              className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500"
            >
              <Calendar className="size-4" aria-hidden="true" />
              Đặt lịch xem phòng
            </button>
            <button
              type="button"
              disabled
              className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-400"
            >
              <FileText className="size-4" aria-hidden="true" />
              Gửi yêu cầu thuê
            </button>
          </>
        )}

        {onOpenChat ? (
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-zinc-100"
          >
            <MessageSquare className="size-4 text-muted" aria-hidden="true" />
            Nhắn tin hỏi chủ trọ
          </button>
        ) : (
          <Link
            to={messagePath}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-zinc-100"
          >
            <MessageSquare className="size-4 text-muted" aria-hidden="true" />
            Nhắn tin hỏi chủ trọ
          </Link>
        )}
      </div>
    </aside>
  );
}
