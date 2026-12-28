import { landlordAppointmentAssets } from '@/assets/landlord-appointments';

import type { AppointmentsHeroBannerProps } from '../types';

export function AppointmentsHeroBanner({
  onOpenFunnelHistory,
  onOpenCreateExternal,
}: AppointmentsHeroBannerProps) {
  return (
    <section
      className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border-subtle
        bg-surface-card p-[17px] shadow-soft-sm"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary sm:text-xl">
          Lịch hẹn &amp; Yêu cầu thuê
        </h1>
        <p className="text-xs text-text-muted">
          Quản lý lịch hẹn xem phòng, duyệt yêu cầu thuê và theo dõi đặt cọc giữ chỗ.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenFunnelHistory}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm border
            border-border-subtle bg-white px-3.5 text-xs font-semibold whitespace-nowrap
            text-text-primary transition hover:bg-canvas hover:text-brand-500 focus-visible:outline-2
            focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img
            src={landlordAppointmentAssets.historyIcon}
            alt=""
            className="h-[13.5px] w-[13.5px] shrink-0"
          />
          <span>Nhật ký phễu</span>
        </button>

        <button
          type="button"
          onClick={onOpenCreateExternal}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm bg-brand-500 px-4
            text-xs font-semibold whitespace-nowrap text-white shadow-soft-xs transition
            hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-brand-500"
        >
          <img
            src={landlordAppointmentAssets.plusCircleIcon}
            alt=""
            className="h-[15px] w-[15px] shrink-0"
          />
          <span>Tạo hẹn ngoài hệ thống</span>
        </button>
      </div>
    </section>
  );
}
