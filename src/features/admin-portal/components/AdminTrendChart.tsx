import { useState } from 'react';

import type { AdminTrendChartProps } from '../types';
import { formatNumberVi } from '../utils/helpers';

export function AdminTrendChart({ points }: AdminTrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(Math.max(0, points.length - 1));

  if (points.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-xs text-text-muted">
        Chưa có dữ liệu xu hướng.
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padX = 28;
  const padTop = 20;
  const padBottom = 34;
  const plotWidth = width - padX * 2;
  const plotHeight = height - padTop - padBottom;

  const maxValue = Math.max(
    100,
    ...points.flatMap((point) => [point.tenants, point.verifiedLandlords]),
  );

  const getX = (index: number) =>
    points.length === 1 ? width / 2 : padX + (index / (points.length - 1)) * plotWidth;
  const getY = (value: number) => padTop + plotHeight - (value / maxValue) * plotHeight;

  const buildPath = (values: number[]) =>
    values
      .map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(val).toFixed(1)}`)
      .join(' ');

  const tenantPath = buildPath(points.map((point) => point.tenants));
  const landlordPath = buildPath(points.map((point) => point.verifiedLandlords));
  const safeIndex = Math.min(activeIndex, points.length - 1);
  const focusedPoint = points[safeIndex];

  return (
    <div className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full"
        role="img"
        aria-label="Biểu đồ xu hướng tăng trưởng khách thuê và chủ trọ xác thực"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + ratio * plotHeight;
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray={ratio === 1 ? undefined : '4 4'}
            />
          );
        })}

        <path
          d={tenantPath}
          fill="none"
          stroke="#1B2CC1"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={landlordPath}
          fill="none"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, idx) => {
          const x = getX(idx);
          const isActive = idx === safeIndex;
          return (
            <g
              key={point.dateLabel}
              className="cursor-pointer focus:outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Xem số liệu mốc ${point.dateLabel}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setActiveIndex(idx);
                }
              }}
            >
              <rect
                x={x - 24}
                y={padTop}
                width={48}
                height={plotHeight + padBottom}
                fill="transparent"
              />
              {isActive && (
                <line
                  x1={x}
                  x2={x}
                  y1={padTop}
                  y2={padTop + plotHeight}
                  stroke="#C2CBFF"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={x}
                cy={getY(point.tenants)}
                r={isActive ? 5 : 3.5}
                fill="#FFFFFF"
                stroke="#1B2CC1"
                strokeWidth="2.5"
              />
              <circle
                cx={x}
                cy={getY(point.verifiedLandlords)}
                r={isActive ? 5 : 3.5}
                fill="#FFFFFF"
                stroke="#10B981"
                strokeWidth="2.5"
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill={isActive ? '#091540' : '#6E7DB4'}
                fontWeight={isActive ? 700 : 500}
              >
                {point.dateLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {focusedPoint && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2 text-xs">
          <span className="font-semibold text-text-primary">Mốc {focusedPoint.dateLabel}</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-brand-600">
              <span className="h-2 w-2 rounded-full bg-brand-500" />
              {formatNumberVi(focusedPoint.tenants)} khách thuê
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-secondary-700">
              <span className="h-2 w-2 rounded-full bg-secondary-500" />
              {formatNumberVi(focusedPoint.verifiedLandlords)} chủ trọ xác thực
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
