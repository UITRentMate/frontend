import { landlordAppointmentAssets } from '@/assets/landlord-appointments';

import type { AppointmentsKpiStripProps } from '../types';
import { padTwoDigits } from '../utils/helpers';

export function AppointmentsKpiStrip({
  pendingAppointmentsCount,
  pendingRequestsCount,
  awaitingDepositCount,
  weeklyCompletedCount,
  onSelectAppointmentsTab,
  onSelectRequestsTab,
  onSelectCompletedTours,
}: AppointmentsKpiStripProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button
        type="button"
        onClick={onSelectAppointmentsTab}
        className="group relative flex min-h-[114px] cursor-pointer items-start justify-between
          overflow-hidden rounded-[16px] border border-border-subtle bg-surface-card p-[21px] text-left
          shadow-soft-xs transition hover:border-warning-border hover:shadow-soft-sm
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div className="flex flex-col gap-1">
          <span className="font-sans text-[12px]/[16px] font-semibold tracking-[0.6px] text-text-muted uppercase">
            Lịch hẹn chờ xác nhận
          </span>
          <div className="flex items-baseline gap-2.5 pt-1">
            <strong className="font-heading text-[36px]/[44px] font-bold tracking-[-0.72px] text-text-primary">
              {padTwoDigits(pendingAppointmentsCount)}
            </strong>
            <span className="rounded-pill bg-warning-soft px-2 py-0.5 font-sans text-[11px]/[14px] font-bold tracking-[0.44px] text-warning">
              Cần xử lý
            </span>
          </div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-warning-soft">
          <img
            src={landlordAppointmentAssets.kpiPendingAppointmentsIcon}
            alt=""
            className="h-[22px] w-[23px]"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 size-24 rounded-pill bg-warning/5"
        />
      </button>

      <button
        type="button"
        onClick={onSelectRequestsTab}
        className="group relative flex min-h-[114px] cursor-pointer items-start justify-between
          overflow-hidden rounded-[16px] border border-border-subtle bg-surface-card p-[21px] text-left
          shadow-soft-xs transition hover:border-brand-200 hover:shadow-soft-sm focus-visible:outline-2
          focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div className="flex flex-col gap-1">
          <span className="font-sans text-[12px]/[16px] font-semibold tracking-[0.6px] text-text-muted uppercase">
            Yêu cầu thuê chờ duyệt
          </span>
          <div className="flex items-baseline gap-2.5 pt-1">
            <strong className="font-heading text-[36px]/[44px] font-bold tracking-[-0.72px] text-text-primary">
              {padTwoDigits(pendingRequestsCount)}
            </strong>
            <span className="rounded-pill bg-brand-50 px-2 py-0.5 font-sans text-[11px]/[14px] font-bold tracking-[0.44px] text-brand-500">
              Thẩm định
            </span>
          </div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-brand-50">
          <img
            src={landlordAppointmentAssets.kpiPendingRequestsIcon}
            alt=""
            className="h-[22px] w-[22px]"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 size-24 rounded-pill bg-brand-500/5"
        />
      </button>

      <button
        type="button"
        onClick={onSelectRequestsTab}
        className="group relative flex min-h-[114px] cursor-pointer items-start justify-between
          overflow-hidden rounded-[16px] border border-border-subtle bg-surface-card p-[21px] text-left
          shadow-soft-xs transition hover:border-warning-border hover:shadow-soft-sm
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div className="flex flex-col gap-1">
          <span className="font-sans text-[12px]/[16px] font-semibold tracking-[0.6px] text-text-muted uppercase">
            Đang chờ cọc 24h
          </span>
          <div className="flex items-baseline gap-2.5 pt-1">
            <strong className="font-heading text-[36px]/[44px] font-bold tracking-[-0.72px] text-text-primary">
              {padTwoDigits(awaitingDepositCount)}
            </strong>
            <span className="rounded-pill bg-warning-soft px-2 py-0.5 font-sans text-[11px]/[14px] font-bold tracking-[0.44px] text-warning">
              Đếm ngược
            </span>
          </div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-warning-soft">
          <img
            src={landlordAppointmentAssets.kpiDepositHoldIcon}
            alt=""
            className="h-[22px] w-[18px]"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 size-24 rounded-pill bg-warning/5"
        />
      </button>

      <button
        type="button"
        onClick={onSelectCompletedTours}
        className="group relative flex min-h-[114px] cursor-pointer items-start justify-between
          overflow-hidden rounded-[16px] border border-border-subtle bg-surface-card p-[21px] text-left
          shadow-soft-xs transition hover:border-success-border hover:shadow-soft-sm
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div className="flex flex-col gap-1">
          <span className="font-sans text-[12px]/[16px] font-semibold tracking-[0.6px] text-text-muted uppercase">
            Khảo sát tuần này
          </span>
          <div className="flex items-baseline gap-2 pt-1">
            <strong className="font-heading text-[36px]/[44px] font-bold tracking-[-0.72px] text-text-primary">
              {padTwoDigits(weeklyCompletedCount)}
            </strong>
            <span className="font-heading text-[15px]/[22px] font-semibold text-text-muted">
              lượt
            </span>
            <span className="rounded-pill bg-success-soft px-2 py-0.5 font-sans text-[11px]/[14px] font-bold tracking-[0.44px] text-secondary-500">
              Tốt
            </span>
          </div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-success-soft">
          <img
            src={landlordAppointmentAssets.kpiCompletedToursIcon}
            alt=""
            className="h-[22px] w-[22px]"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 size-24 rounded-pill bg-success/5"
        />
      </button>
    </div>
  );
}
