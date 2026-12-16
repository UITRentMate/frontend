import { landlordAppointmentAssets } from '@/assets/landlord-appointments';

import type { AppointmentsHeroBannerProps } from '../types';

export function AppointmentsHeroBanner({
  onOpenFunnelHistory,
  onOpenCreateExternal,
}: AppointmentsHeroBannerProps) {
  return (
    <section
      className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-border-subtle
        bg-surface-card p-5 shadow-soft-xs"
    >
      <div className="flex flex-col gap-1">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-0.5">
          <span className="size-1.5 rounded-pill bg-success" aria-hidden="true" />
          <span className="font-sans text-[11px]/[14px] font-semibold tracking-[0.44px] text-secondary-500">
            Đồng bộ thời gian thực
          </span>
        </div>
        <h1 className="font-heading text-[26px]/[34px] font-bold tracking-[-0.7px] text-text-primary sm:text-[28px]/[36px]">
          Lịch hẹn &amp; Yêu cầu thuê
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenFunnelHistory}
          className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[12px] border
            border-brand-200 bg-brand-50/60 px-4 text-[14px]/[20px] font-semibold tracking-[0.14px]
            text-text-primary transition hover:bg-brand-50 focus-visible:outline-2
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
          className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[12px] bg-brand-500 px-4
            text-[14px]/[20px] font-semibold tracking-[0.14px] text-white shadow-soft-xs transition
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
