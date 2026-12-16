import { Bike, Building2, Droplets, Home, Info, Zap } from 'lucide-react';

import { formatVnd } from '@/lib/format';

import type { RoomMonthlyFeesSectionProps } from '../types';

export function RoomMonthlyFeesSection({ room }: RoomMonthlyFeesSectionProps) {
  const primaryServiceFee = room.serviceFees[0];

  return (
    <section className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-ink">
            <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
            Bảng chi phí hàng tháng minh bạch
          </h2>
          <p className="mt-1 pl-3.5 text-xs italic text-soft">
            Các mức giá được xác thực và cố định trong hợp đồng thuê điện tử
          </p>
        </div>

        <span className="rounded-full border border-line-strong bg-chip px-3 py-1 text-[11px] font-bold text-brand">
          Công tơ riêng từng phòng
        </span>
      </div>

      <dl className="divide-y divide-line rounded-xl border border-line bg-wash/40 px-4">
        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <Home className="size-4 text-soft" aria-hidden="true" />
            Tiền thuê phòng
          </dt>
          <dd className="text-sm font-bold text-brand">
            {formatVnd(room.priceVnd)}{' '}
            <span className="text-xs font-normal text-muted">/tháng</span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <Zap className="size-4 text-soft" aria-hidden="true" />
            Tiền điện sinh hoạt
          </dt>
          <dd className="text-sm font-bold text-ink">
            {formatVnd(room.electricityPerKwhVnd)}{' '}
            <span className="text-xs font-normal text-muted">/kWh</span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <Droplets className="size-4 text-soft" aria-hidden="true" />
            Tiền nước sinh hoạt
          </dt>
          <dd className="text-sm font-bold text-ink">
            {formatVnd(room.waterPerM3Vnd)}{' '}
            <span className="text-xs font-normal text-muted">/m³</span>
          </dd>
        </div>

        {primaryServiceFee ? (
          room.serviceFees.map((fee) => (
            <div key={fee.id} className="flex items-center justify-between gap-3 py-3.5">
              <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <Building2 className="size-4 text-soft" aria-hidden="true" />
                {fee.feeName}
              </dt>
              <dd className="text-sm font-bold text-ink">
                {formatVnd(fee.monthlyAmountVnd)}{' '}
                <span className="text-xs font-normal text-muted">/phòng/tháng</span>
              </dd>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-between gap-3 py-3.5">
            <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
              <Building2 className="size-4 text-soft" aria-hidden="true" />
              Phí dịch vụ &amp; Quản lý chung
            </dt>
            <dd className="text-sm font-bold text-ink">
              150.000 ₫ <span className="text-xs font-normal text-muted">/phòng/tháng</span>
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <Bike className="size-4 text-soft" aria-hidden="true" />
            Phí gửi xe máy tại hầm
          </dt>
          <dd className="text-right">
            <span className="block text-sm font-bold text-[#047857]">
              {room.parkingFeeLabel ?? 'Miễn phí 1 xe'}
            </span>
            {room.parkingFeeSubLabel && (
              <span className="block text-[11px] text-soft">{room.parkingFeeSubLabel}</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-xs leading-5 text-amber-900">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p>
          {room.billingNote ??
            'Lưu ý minh bạch: Chi phí thực tế mỗi tháng sẽ được cộng dồn dựa trên chỉ số công tơ điện và đồng hồ nước thực tế. Chủ trọ xuất hóa đơn trực tiếp qua RentMate vào ngày 28 hàng tháng.'}
        </p>
      </div>
    </section>
  );
}
