import type { WeeklyScheduleViewProps } from '../types';
import { buildWeeklyScheduleMeta, parseIsoDateLocal } from '../utils/helpers';

export function WeeklyScheduleView({
  appointments,
  referenceDateIso,
  onOpenReschedule,
}: WeeklyScheduleViewProps) {
  const weekMeta = buildWeeklyScheduleMeta(referenceDateIso);

  return (
    <div className="rounded-[16px] border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-[16px]/[24px] font-bold text-text-primary">
            Lịch tuần điều phối xem phòng
          </h3>
          <p className="text-xs text-text-muted">
            Tuần {weekMeta.weekRangeLabel} • Nhấp vào lịch hẹn để điều chỉnh khung giờ
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-7">
        {weekMeta.columns.map((day) => {
          const dayItems = appointments.filter((item) =>
            parseIsoDateLocal(item.scheduledDateIso)
              ? item.scheduledDateIso === day.dateIso
              : item.dayIndex === day.dayIndex,
          );
          const isToday = day.dayIndex === weekMeta.todayDayIndex;

          return (
            <div
              key={day.dayIndex}
              className={`flex min-h-[220px] flex-col gap-2 rounded-[12px] border p-3 ${
                isToday ? 'border-brand-300 bg-brand-50/40' : 'border-border-subtle bg-canvas/70'
              }`}
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                <span className="text-xs font-bold text-text-primary">{day.label}</span>
                <span
                  className={`rounded-pill px-2 py-0.5 text-[10px] font-semibold ${
                    isToday ? 'bg-brand-500 text-white' : 'bg-surface-card text-text-muted'
                  }`}
                >
                  {day.dateLabel}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {dayItems.map((item) => {
                  const canReschedule =
                    item.status === 'pending' || item.status === 'confirmed';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canReschedule}
                      onClick={() => {
                        if (canReschedule) onOpenReschedule(item);
                      }}
                      className={`flex flex-col gap-1 rounded-[10px] border p-2.5 text-left transition focus-visible:outline-2
                        focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                          canReschedule
                            ? 'cursor-pointer hover:shadow-soft-xs'
                            : 'cursor-default opacity-75'
                        } ${
                          item.status === 'pending'
                            ? 'border-warning-border bg-warning-soft/70'
                            : item.status === 'completed'
                              ? 'border-border-subtle bg-surface-card'
                              : item.status === 'cancelled' || item.status === 'rejected'
                                ? 'border-danger-border bg-danger-soft/60'
                                : 'border-success-border bg-success-soft/70'
                        }`}
                    >
                      <span className="text-[11px] font-bold text-text-primary">
                        {item.roomCode} • {item.guestName}
                      </span>
                      <span className="text-[11px] text-text-muted">{item.scheduledTimeLabel}</span>
                      <span className="text-[10px] font-semibold text-brand-500">
                        {item.status === 'pending'
                          ? 'Chờ chốt giờ'
                          : item.status === 'confirmed'
                            ? 'Đã xác nhận'
                            : item.status === 'completed'
                              ? 'Đã xong'
                              : item.status === 'rejected'
                                ? 'Đã từ chối'
                                : 'Đã hủy'}
                      </span>
                    </button>
                  );
                })}

                {dayItems.length === 0 && (
                  <p className="py-6 text-center text-[11px] text-text-disabled">Trống lịch</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}