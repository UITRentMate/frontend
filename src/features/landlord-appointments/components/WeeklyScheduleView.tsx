import { WEEKLY_DAY_COLUMNS } from '../constants';
import type { WeeklyScheduleViewProps } from '../types';

export function WeeklyScheduleView({
  appointments,
  onOpenReschedule,
}: WeeklyScheduleViewProps) {
  return (
    <div className="rounded-[16px] border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-[16px]/[24px] font-bold text-text-primary">
            Lịch tuần điều phối xem phòng
          </h3>
          <p className="text-xs text-text-muted">
            Tuần 26/10 – 01/11/2026 • Nhấp vào lịch hẹn để điều chỉnh khung giờ
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-7">
        {WEEKLY_DAY_COLUMNS.map((day) => {
          const dayItems = appointments.filter((item) => item.dayIndex === day.dayIndex);
          const isToday = day.dayIndex === 2;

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
                {dayItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenReschedule(item)}
                    className={`flex flex-col gap-1 rounded-[10px] border p-2.5 text-left transition hover:shadow-soft-xs ${
                      item.status === 'pending'
                        ? 'border-warning-border bg-warning-soft/70'
                        : item.status === 'completed'
                          ? 'border-border-subtle bg-surface-card opacity-75'
                          : item.status === 'cancelled'
                            ? 'border-danger-border bg-danger-soft/60 opacity-75'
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
                            : 'Đã hủy'}
                    </span>
                  </button>
                ))}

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
