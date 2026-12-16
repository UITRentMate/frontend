import React from 'react';

import step1WarningSvg from '@/assets/invoice-detail/step-1-warning.svg';
import step2AlertSvg from '@/assets/invoice-detail/step-2-alert.svg';
import step3ContractSvg from '@/assets/invoice-detail/step-3-contract.svg';
import violationScaleSvg from '@/assets/invoice-detail/violation-scale.svg';

import { WATER_REGULATION_FOOTER_NOTE, WATER_VIOLATION_LEVEL_META } from '../constants';
import { clampWaterViolationLevel } from '../utils/validation';
import type { InvoiceWaterViolationTrackerProps } from '../types';

const VIOLATION_STEPS = [
  {
    step: 1 as const,
    iconSrc: step1WarningSvg,
    title: '1 kỳ',
    description: 'Nhắc nhở',
  },
  {
    step: 2 as const,
    iconSrc: step2AlertSvg,
    title: '2 kỳ liên tiếp',
    description: 'Cảnh báo vi phạm',
  },
  {
    step: 3 as const,
    iconSrc: step3ContractSvg,
    title: '3 kỳ liên tiếp',
    description: 'Chuyển chủ trọ xem xét xử lý hợp đồng',
  },
];

export const InvoiceWaterViolationTracker: React.FC<InvoiceWaterViolationTrackerProps> = ({
  waterViolationStreak,
}) => {
  const currentLevel = clampWaterViolationLevel(waterViolationStreak);
  const levelMeta = WATER_VIOLATION_LEVEL_META[currentLevel];

  return (
    <div className="w-full bg-canvas/70 border border-border-subtle rounded-lg p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <img src={violationScaleSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <h3 className="text-xs font-semibold text-text-primary">
            Thang theo dõi vi phạm nhập chỉ số nước:
          </h3>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-pill text-[11px] font-bold ${levelMeta.badgeClassName}`}
        >
          {levelMeta.badgeLabel}
        </span>
      </div>

      <ol
        aria-label="Các cấp độ theo dõi vi phạm nhập chỉ số nước"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {VIOLATION_STEPS.map((item) => {
          const isActive = currentLevel === item.step;
          const isReached = currentLevel > item.step;

          const cardStyle =
            isActive && item.step === 3
              ? 'bg-danger-soft border-danger-border text-danger'
              : isActive
                ? 'bg-warning-soft border-warning-border text-warning-text'
                : isReached
                  ? 'bg-warning-soft/50 border-warning-border text-warning-text'
                  : 'bg-surface-card border-border-subtle text-text-muted';

          return (
            <li
              key={item.step}
              aria-current={isActive ? 'step' : undefined}
              className={`border rounded-sm px-2.5 py-2.5 flex flex-col items-center justify-center gap-1 text-center ${cardStyle}`}
            >
              <div className="flex items-center justify-center gap-1">
                <img src={item.iconSrc} alt="" aria-hidden="true" className="block shrink-0" />
                <span className="text-[11px] font-semibold">{item.title}</span>
              </div>
              <span className="text-[10px] leading-snug">
                {isActive ? `${item.description} (Đang kích hoạt)` : item.description}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="text-[11px] text-text-muted leading-relaxed">{WATER_REGULATION_FOOTER_NOTE}</p>
    </div>
  );
};

export default InvoiceWaterViolationTracker;
