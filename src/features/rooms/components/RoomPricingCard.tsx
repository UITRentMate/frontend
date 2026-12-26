import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, FileText, MessageSquare, Phone } from 'lucide-react';

import { formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';

import type { RoomPricingCardProps } from '../types';

const GUARANTEES = [
  'Không mất phí trung gian / môi giới',
  'Hợp đồng pháp lý mẫu minh bạch, chuẩn hóa',
  'Hỗ trợ chuyển vào ngay trong ngày',
];

export function RoomPricingCard({ room, onOpenChat }: RoomPricingCardProps) {
  const canRequest = room.status === 'available';
  const schedulePath = ROUTES.ROOM_SCHEDULE_TOUR.replace(':id', room.id);
  const rentalRequestPath = ROUTES.ROOM_RENTAL_REQUEST.replace(':id', room.id);
  const messagePath = `${ROUTES.MESSAGES}?roomId=${encodeURIComponent(room.id)}`;

  const summaryRows: [string, string][] = [
    ['Thời gian dọn vào:', room.moveInTimeLabel ?? 'Chuyển vào ngay'],
    ['Hợp đồng:', room.contractDurationLabel ?? 'Ký điện tử từ 6 - 12 tháng'],
    ['Hình thức thanh toán:', room.paymentCycleLabel ?? 'Đầu mỗi tháng (1 - 5 hàng tháng)'],
  ];

  return (
    <aside className="rounded-2xl border border-line-strong/80 bg-white p-6 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[30px] leading-9 font-bold tracking-[-0.6px] text-brand">
          {formatVnd(room.priceVnd)}
        </span>
        <span className="text-sm font-medium text-muted">/tháng</span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
        <span>Tiền đặt cọc giữ chỗ:</span>
        <strong className="font-semibold text-ink">
          {formatVnd(room.depositVnd)}
          {room.priceVnd > 0
            ? ` (${Number((room.depositVnd / room.priceVnd).toFixed(1))} tháng)`
            : ''}
        </strong>
      </div>

      <div
        className={`mt-4 flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${
          canRequest
            ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]'
            : 'border-amber-200 bg-amber-50 text-amber-800'
        }`}
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
        <span>
          {canRequest
            ? 'Phòng đang sẵn sàng nhận người thuê'
            : 'Phòng hiện tạm dừng nhận yêu cầu mới'}
        </span>
      </div>

      <dl className="mt-4 divide-y divide-line border-y border-line text-xs">
        {summaryRows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-2 py-2.5">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-2.5">
        {canRequest ? (
          <>
            <Link
              to={schedulePath}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#14229c]"
            >
              <Calendar className="size-4" aria-hidden="true" />
              Đặt lịch xem phòng
            </Link>
            <Link
              to={rentalRequestPath}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand bg-white px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-wash"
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
              className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500"
            >
              <Calendar className="size-4" aria-hidden="true" />
              Đặt lịch xem phòng
            </button>
            <button
              type="button"
              disabled
              className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-400"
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
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-wash px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-line-strong hover:bg-chip"
          >
            <MessageSquare className="size-4 text-brand" aria-hidden="true" />
            Nhắn tin hỏi chủ trọ
          </button>
        ) : (
          <Link
            to={messagePath}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-wash px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-line-strong hover:bg-chip"
          >
            <MessageSquare className="size-4 text-brand" aria-hidden="true" />
            Nhắn tin hỏi chủ trọ
          </Link>
        )}
      </div>

      <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-muted">
        {GUARANTEES.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#10b981]" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-t border-line pt-3 text-center text-xs text-muted">
        Cần hỗ trợ xem nhà gấp?{' '}
        <a
          href="tel:19008899"
          className="inline-flex items-center gap-1 font-bold text-ink hover:text-brand"
        >
          <Phone className="size-3 text-brand" aria-hidden="true" />
          Gọi 1900 8899
        </a>
      </p>
    </aside>
  );
}
