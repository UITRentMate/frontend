import React from 'react';

import statConfirmedSvg from '@/assets/payment-history/stat-confirmed.svg';
import statPendingSvg from '@/assets/payment-history/stat-pending.svg';
import statTotalRecordsSvg from '@/assets/payment-history/stat-total-records.svg';
import { formatCurrency } from '@/utils';

import type { PaymentHistorySummaryCardsProps } from '../types';

export const PaymentHistorySummaryCards: React.FC<PaymentHistorySummaryCardsProps> = ({
  summary,
}) => {
  return (
    <section
      aria-label="Thống kê tổng quan lịch sử thanh toán"
      className="w-full grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      <div className="bg-surface-card border border-brand-200 rounded-sm px-4 py-3.5 shadow-soft-xs flex flex-col justify-between gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary">
            TỔNG GIAO DỊCH
          </span>
          <img src={statTotalRecordsSvg} alt="" aria-hidden="true" className="block shrink-0" />
        </div>
        <div className="space-y-0.5">
          <p className="font-heading text-[22px] leading-7 font-semibold tracking-tight text-text-primary">
            {summary.totalRecords} bản ghi
          </p>
          <p className="text-xs text-text-muted">Toàn bộ ghi nhận chuyển khoản</p>
        </div>
      </div>

      <div className="bg-surface-card border border-brand-200 rounded-sm px-4 py-3.5 shadow-soft-xs flex flex-col justify-between gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-secondary-700">
            ĐÃ XÁC NHẬN
          </span>
          <img src={statConfirmedSvg} alt="" aria-hidden="true" className="block shrink-0" />
        </div>
        <div className="space-y-0.5">
          <p className="font-heading text-[22px] leading-7 font-semibold tracking-tight text-text-primary">
            {formatCurrency(summary.confirmedAmount)}
          </p>
          <p className="text-xs text-text-secondary">
            Chỉ tính các giao dịch chủ trọ đã xác nhận thu tiền
          </p>
        </div>
      </div>

      <div className="bg-surface-card border border-brand-200 rounded-sm px-4 py-3.5 shadow-soft-xs flex flex-col justify-between gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-warning-text">
            CHỜ ĐỐI SOÁT
          </span>
          <img src={statPendingSvg} alt="" aria-hidden="true" className="block shrink-0" />
        </div>
        <div className="space-y-0.5">
          <p className="font-heading text-[22px] leading-7 font-semibold tracking-tight text-text-primary">
            {formatCurrency(summary.pendingAmount)}
          </p>
          <p className="text-xs text-text-secondary">
            Giao dịch đang chờ chủ trọ kiểm tra tài khoản
          </p>
        </div>
      </div>
    </section>
  );
};

export default PaymentHistorySummaryCards;
