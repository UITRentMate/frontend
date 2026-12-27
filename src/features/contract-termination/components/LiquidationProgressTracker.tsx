import React from 'react';

import liquidationArrowSvg from '@/assets/contract-termination/liquidation-arrow.svg';
import liquidationTrackerSvg from '@/assets/contract-termination/liquidation-tracker.svg';
import { formatCurrency } from '@/utils';

import type { LiquidationProgressTrackerProps } from '../types';

export const LiquidationProgressTracker: React.FC<LiquidationProgressTrackerProps> = ({
  depositAmount,
  settlementStatusNote,
  hasLiquidationStatement,
  hasSubmittedNotice,
  onViewLiquidation,
}) => {
  return (
    <div className="bg-brand-50/70 border border-brand-200/70 rounded-sm p-3.5 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <img src={liquidationTrackerSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h3 className="text-xs font-semibold text-text-primary">
            Theo dõi tiến trình thanh lý hợp đồng
          </h3>
        </div>

        <span className="bg-surface-card border border-brand-200/70 rounded-xs px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
          {hasSubmittedNotice ? 'Đã gửi thông báo' : 'Chờ gửi yêu cầu'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
        <div className="bg-surface-card border border-brand-200/50 rounded-xs p-2.5 flex flex-col gap-1">
          <span className="text-xs font-semibold text-text-secondary">Tiền cọc ghi nhận:</span>
          <strong className="text-sm font-semibold text-text-primary">
            {formatCurrency(depositAmount)}
          </strong>
        </div>

        <div className="bg-surface-card border border-brand-200/50 rounded-xs p-2.5 flex flex-col gap-1">
          <span className="text-xs font-semibold text-text-secondary">
            Bàn giao phòng &amp; Quyết toán:
          </span>
          <span className="text-xs text-text-secondary leading-snug">{settlementStatusNote}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-text-muted">
          * Khả dụng khi chủ trọ đã lập bảng đối soát bàn giao
        </span>

        <button
          type="button"
          disabled={!hasLiquidationStatement}
          onClick={onViewLiquidation}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-600 disabled:text-text-muted disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Xem quyết toán thanh lý</span>
          <img src={liquidationArrowSvg} alt="" aria-hidden="true" className="shrink-0" />
        </button>
      </div>
    </div>
  );
};

export default LiquidationProgressTracker;
