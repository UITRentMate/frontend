import { landlordAppointmentAssets } from '@/assets/landlord-appointments';

import type { TodayTimelinePanelProps } from '../types';

export function TodayTimelinePanel({ todayDateLabel, milestones }: TodayTimelinePanelProps) {
  return (
    <aside
      className="flex flex-col gap-3 rounded-[16px] border border-border-subtle bg-surface-card
        p-[21px] shadow-soft-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
        <div>
          <h3 className="font-heading text-[15px]/[22px] font-bold tracking-[-0.375px] text-text-primary">
            Trục thời gian hôm nay
          </h3>
          <p className="text-[12px]/[16px] font-medium text-text-muted">
            {todayDateLabel} • {milestones.length} mốc điều phối
          </p>
        </div>

        <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-brand-50">
          <img
            src={landlordAppointmentAssets.timelineTrendIcon}
            alt=""
            className="h-[9px] w-[16.5px]"
          />
        </span>
      </div>

      <div className="relative flex flex-col gap-5 pl-6">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[7px] w-[2px] bg-border-subtle"
        />

        {milestones.map((item) => {
          const isUpcoming = item.status === 'upcoming';
          const isDone = item.status === 'done';
          const isPending = item.status === 'pending';

          return (
            <div key={item.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute top-1 -left-6 grid size-4 place-items-center rounded-pill border-2 ${
                  isUpcoming
                    ? 'border-brand-500 bg-brand-50'
                    : isPending
                      ? 'border-warning bg-warning-soft'
                      : 'border-success bg-success-soft'
                }`}
              >
                {isDone ? (
                  <span className="text-[9px] leading-none font-bold text-secondary-500">✓</span>
                ) : (
                  <span
                    className={`size-1.5 rounded-pill ${
                      isUpcoming ? 'bg-brand-500' : isPending ? 'bg-warning' : 'bg-success'
                    }`}
                  />
                )}
              </span>

              <div
                className={`flex flex-col gap-0.5 rounded-[12px] p-3.5 ${
                  isUpcoming
                    ? 'border-2 border-brand-500 bg-brand-50/40'
                    : 'border border-border-subtle bg-canvas'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px]/[14px] font-bold tracking-[0.44px] ${
                      isUpcoming ? 'text-brand-500' : 'text-text-muted'
                    }`}
                  >
                    {item.timeLabel}
                  </span>

                  <span
                    className={`rounded-[4px] px-2 py-0.5 text-[10px]/[14px] font-bold ${
                      isUpcoming
                        ? 'bg-brand-50 text-brand-500'
                        : isPending
                          ? 'bg-warning-soft text-warning'
                          : 'bg-success-soft text-secondary-500'
                    }`}
                  >
                    {item.statusLabel}
                  </span>
                </div>

                <p className="pt-0.5 text-[12px]/[16px] font-bold text-text-primary">{item.title}</p>
                <p className="text-[12px]/[16px] font-medium text-text-muted">{item.description}</p>
              </div>
            </div>
          );
        })}

        {milestones.length === 0 && (
          <p className="py-4 text-xs text-text-muted">
            Chưa có mốc lịch hẹn nào trong ngày hôm nay.
          </p>
        )}
      </div>
    </aside>
  );
}
