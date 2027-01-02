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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <button
        type="button"
        onClick={onSelectAppointmentsTab}
        className="flex min-h-[120px] cursor-pointer items-center justify-between gap-2
          rounded-[12px] border border-border-subtle bg-surface-card p-[17px] text-left
          shadow-soft-sm transition hover:border-brand-200 hover:shadow-soft-md
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div>
          <span className="block font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
            Lịch hẹn chờ xác nhận
          </span>
          <strong className="my-[5px] block font-heading text-[clamp(20px,1.7vw,28px)] leading-[1.4] font-bold tabular-nums text-warning">
            {padTwoDigits(pendingAppointmentsCount)}
          </strong>
          <small className="block text-[11px] text-text-muted">Cần xử lý</small>
        </div>
        <span className="grid shrink-0 place-items-center rounded-sm border border-warning-border bg-warning-soft p-3">
          <img
            src={landlordAppointmentAssets.kpiPendingAppointmentsIcon}
            alt=""
            className="h-[22px] w-[23px]"
          />
        </span>
      </button>

      <button
        type="button"
        onClick={onSelectRequestsTab}
        className="flex min-h-[120px] cursor-pointer items-center justify-between gap-2
          rounded-[12px] border border-border-subtle bg-surface-card p-[17px] text-left
          shadow-soft-sm transition hover:border-brand-200 hover:shadow-soft-md
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div>
          <span className="block font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
            Yêu cầu thuê chờ duyệt
          </span>
          <strong className="my-[5px] block font-heading text-[clamp(20px,1.7vw,28px)] leading-[1.4] font-bold tabular-nums text-text-primary">
            {padTwoDigits(pendingRequestsCount)}
          </strong>
          <small className="block text-[11px] text-text-muted">Cần thẩm định</small>
        </div>
        <span className="grid shrink-0 place-items-center rounded-sm border border-brand-100 bg-brand-50 p-3">
          <img
            src={landlordAppointmentAssets.kpiPendingRequestsIcon}
            alt=""
            className="h-[22px] w-[22px]"
          />
        </span>
      </button>

      <button
        type="button"
        onClick={onSelectRequestsTab}
        className="flex min-h-[120px] cursor-pointer items-center justify-between gap-2
          rounded-[12px] border border-border-subtle bg-surface-card p-[17px] text-left
          shadow-soft-sm transition hover:border-brand-200 hover:shadow-soft-md
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div>
          <span className="block font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
            Đang chờ cọc 24h
          </span>
          <strong className="my-[5px] block font-heading text-[clamp(20px,1.7vw,28px)] leading-[1.4] font-bold tabular-nums text-warning">
            {padTwoDigits(awaitingDepositCount)}
          </strong>
          <small className="block text-[11px] text-text-muted">Đang giữ chỗ</small>
        </div>
        <span className="grid shrink-0 place-items-center rounded-sm border border-warning-border bg-warning-soft p-3">
          <img
            src={landlordAppointmentAssets.kpiDepositHoldIcon}
            alt=""
            className="h-[22px] w-[18px]"
          />
        </span>
      </button>

      <button
        type="button"
        onClick={onSelectCompletedTours}
        className="flex min-h-[120px] cursor-pointer items-center justify-between gap-2
          rounded-[12px] border border-border-subtle bg-surface-card p-[17px] text-left
          shadow-soft-sm transition hover:border-brand-200 hover:shadow-soft-md
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <div>
          <span className="block font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
            Khảo sát tuần này
          </span>
          <strong className="my-[5px] block font-heading text-[clamp(20px,1.7vw,28px)] leading-[1.4] font-bold tabular-nums text-secondary-600">
            {padTwoDigits(weeklyCompletedCount)}
            <small className="ml-1 inline font-sans text-xs font-normal text-text-muted">lượt</small>
          </strong>
          <small className="block text-[11px] text-secondary-600">Hoàn tất xem phòng</small>
        </div>
        <span className="grid shrink-0 place-items-center rounded-sm border border-success-border bg-success-soft p-3">
          <img
            src={landlordAppointmentAssets.kpiCompletedToursIcon}
            alt=""
            className="h-[22px] w-[22px]"
          />
        </span>
      </button>
    </div>
  );
}
