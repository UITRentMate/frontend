import type { AdminDonutChartProps } from '../types';

export function AdminDonutChart({ items, totalCount }: AdminDonutChartProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = items.reduce<
    Array<{
      id: string;
      colorHex: string;
      dashArray: string;
      dashOffset: number;
    }>
  >((acc, item) => {
    const previousPercent = items
      .slice(0, acc.length)
      .reduce((sum, entry) => sum + entry.percent, 0);
    const segmentLength = (item.percent / 100) * circumference;
    acc.push({
      id: item.id,
      colorHex: item.colorHex,
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -((previousPercent / 100) * circumference),
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Biểu đồ phân bổ sự cố và khiếu nại">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#EEF0FF"
            strokeWidth="16"
          />
          {segments.map((segment) => (
            <circle
              key={segment.id}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.colorHex}
              strokeWidth="16"
              strokeDasharray={segment.dashArray}
              strokeDashoffset={segment.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl font-bold text-text-primary">{totalCount}</span>
          <span className="text-[11px] font-medium text-text-muted">Tổng số vụ</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2.5 text-xs">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium text-text-secondary">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.colorHex }}
              />
              {item.label}
            </span>
            <span className="font-bold text-text-primary">
              {item.count} vụ ({item.percent}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
