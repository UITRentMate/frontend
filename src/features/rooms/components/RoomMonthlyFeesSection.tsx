import { Bike, Building2, Droplets, Home, Zap } from 'lucide-react';

import { formatVnd } from '@/lib/format';

import type { RoomMonthlyFeesSectionProps } from '../types';

export function RoomMonthlyFeesSection({ room }: RoomMonthlyFeesSectionProps) {
  const primaryServiceFee = room.serviceFees[0];

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-3">
        <h2 className="text-lg font-bold tracking-tight text-ink">
          Chi phí hàng tháng
        </h2>
        <p className="mt-1 text-xs text-muted">
          Giá cố định theo hợp đồng · Công tơ điện nước riêng từng phòng
        </p>
      </div>

      <dl className="divide-y divide-zinc-200 border-t border-zinc-200">
        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm text-ink">
            <Home className="size-4 text-soft" aria-hidden="true" />
            Tiền thuê phòng
          </dt>
          <dd className="text-sm font-semibold text-ink tabular-nums">
            {formatVnd(room.priceVnd)}{' '}
            <span className="text-xs font-normal text-muted">/tháng</span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm text-ink">
            <Zap className="size-4 text-soft" aria-hidden="true" />
            Tiền điện sinh hoạt
          </dt>
          <dd className="text-sm font-semibold text-ink tabular-nums">
            {formatVnd(room.electricityPerKwhVnd)}{' '}
            <span className="text-xs font-normal text-muted">/kWh</span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm text-ink">
            <Droplets className="size-4 text-soft" aria-hidden="true" />
            Tiền nước sinh hoạt
          </dt>
          <dd className="text-sm font-semibold text-ink tabular-nums">
            {formatVnd(room.waterPerM3Vnd)}{' '}
            <span className="text-xs font-normal text-muted">/m³</span>
          </dd>
        </div>

        {primaryServiceFee ? (
          room.serviceFees.map((fee) => (
            <div key={fee.id} className="flex items-center justify-between gap-3 py-3.5">
              <dt className="flex items-center gap-2.5 text-sm text-ink">
                <Building2 className="size-4 text-soft" aria-hidden="true" />
                {fee.feeName}
              </dt>
              <dd className="text-sm font-semibold text-ink tabular-nums">
                {formatVnd(fee.monthlyAmountVnd)}{' '}
                <span className="text-xs font-normal text-muted">/phòng/tháng</span>
              </dd>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-between gap-3 py-3.5">
            <dt className="flex items-center gap-2.5 text-sm text-ink">
              <Building2 className="size-4 text-soft" aria-hidden="true" />
              Phí dịch vụ khác
            </dt>
            <dd className="text-sm text-muted">Không có phí khác</dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="flex items-center gap-2.5 text-sm text-ink">
            <Bike className="size-4 text-soft" aria-hidden="true" />
            Phí gửi xe máy tại hầm
          </dt>
          <dd className="text-right">
            <span className="block text-sm text-ink">
              {room.parkingFeeLabel ?? 'Chưa cập nhật'}
            </span>
            {room.parkingFeeSubLabel && (
              <span className="block text-[11px] text-soft">{room.parkingFeeSubLabel}</span>
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-1 border-t border-zinc-200 pt-3 text-xs leading-5 text-muted">
        {room.billingNote ??
          'Chi phí thực tế mỗi tháng được tính theo chỉ số công tơ điện, đồng hồ nước và xuất hóa đơn qua RentMate vào ngày 28 hàng tháng.'}
      </p>
    </section>
  );
}
