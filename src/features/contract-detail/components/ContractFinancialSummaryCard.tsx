import React from 'react';

import depositCheckSvg from '@/assets/contract-detail/deposit-check.svg';
import financialSummarySvg from '@/assets/contract-detail/financial-summary.svg';
import { formatCurrency } from '@/utils';

import { CONTRACT_DEPOSIT_STATUS_LABELS } from '../constants';
import {
  calculateContractMonthlyFixedTotal,
  calculateServiceFeesTotal,
} from '../utils/validation';
import type { ContractDepositRecordStatus, ContractFinancialSummaryCardProps } from '../types';

const DEPOSIT_BADGE_STYLES: Record<ContractDepositRecordStatus, string> = {
  COLLECTED: 'bg-secondary-50 border-secondary-200 text-secondary-700',
  AWAITING_DEPOSIT: 'bg-warning-soft border-warning-border text-warning-text',
  REFUNDED: 'bg-settled-soft border-settled-border text-settled-text',
};

export const ContractFinancialSummaryCard: React.FC<ContractFinancialSummaryCardProps> = ({
  financials,
}) => {
  const serviceFeeTotal = calculateServiceFeesTotal(financials.serviceFees);
  const monthlyFixedTotal = calculateContractMonthlyFixedTotal(
    financials.monthlyRent,
    financials.serviceFees
  );
  const depositBadgeStyle = DEPOSIT_BADGE_STYLES[financials.depositStatus];
  const depositBadgeLabel = CONTRACT_DEPOSIT_STATUS_LABELS[financials.depositStatus];

  return (
    <section
      aria-labelledby="contract-financials-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      <div className="border-b border-border-subtle pb-3.5 flex items-center justify-between gap-2">
        <h2 id="contract-financials-heading" className="text-base font-semibold text-text-primary">
          Tài chính hợp đồng
        </h2>
        <img src={financialSummarySvg} alt="" aria-hidden="true" className="shrink-0" />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-brand-500 uppercase tracking-wider">
          Khoản thanh toán định kỳ
        </h3>

        <dl className="flex flex-col gap-3">
          <div className="border-b border-border-subtle/70 pb-2.5 flex items-center justify-between gap-2">
            <dt className="text-sm sm:text-base text-text-secondary">Tiền thuê cơ bản</dt>
            <dd className="text-sm sm:text-base font-semibold text-text-primary">
              <span>{formatCurrency(financials.monthlyRent)} </span>
              <span className="font-normal text-text-muted">/ tháng</span>
            </dd>
          </div>

          <div className="border-b border-border-subtle/70 pb-2.5 flex items-center justify-between gap-2">
            <dt className="text-sm sm:text-base text-text-secondary">Phí dịch vụ cố định</dt>
            <dd className="text-sm sm:text-base font-semibold text-text-primary">
              <span>{formatCurrency(serviceFeeTotal)} </span>
              <span className="font-normal text-text-muted">/ tháng</span>
            </dd>
          </div>
        </dl>

        {financials.serviceFeeDescription && (
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed -mt-1">
            {financials.serviceFeeDescription}
          </p>
        )}

        <div className="bg-brand-50 border border-brand-200 rounded-sm p-3.5 flex items-center justify-between gap-2 mt-1">
          <span className="text-xs font-medium text-brand-800">Tổng phí cố định / tháng:</span>
          <strong className="text-base font-bold text-brand-500">
            {formatCurrency(monthlyFixedTotal)}
          </strong>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-medium text-text-muted uppercase tracking-wider leading-snug">
            Tiền cọc giữ chỗ (1 lần)
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border text-xs font-medium shrink-0 ${depositBadgeStyle}`}
          >
            {financials.depositStatus === 'COLLECTED' && (
              <img src={depositCheckSvg} alt="" aria-hidden="true" className="shrink-0" />
            )}
            <span>{depositBadgeLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <strong className="text-lg font-bold text-text-primary">
            {formatCurrency(financials.depositAmount)}
          </strong>
          <span className="text-xs sm:text-sm text-text-muted">
            Tương đương {financials.depositMonthsEquivalent} tháng thuê
          </span>
        </div>

        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {financials.depositNote}
        </p>
      </div>

      <div className="border-t border-border-subtle pt-4 flex flex-col gap-2.5">
        <h3 className="text-xs sm:text-sm font-semibold text-text-muted uppercase tracking-wide">
          Đơn giá điện, nước chốt cố định
        </h3>

        <dl className="flex flex-col divide-y divide-border-subtle/70">
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-sm sm:text-base text-text-secondary">Đơn giá điện:</dt>
            <dd className="text-sm sm:text-base font-semibold text-text-primary">
              {formatCurrency(financials.electricityRatePerKwh)} / kWh
            </dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-sm sm:text-base text-text-secondary">Đơn giá nước:</dt>
            <dd className="text-sm sm:text-base font-semibold text-text-primary">
              {formatCurrency(financials.waterRatePerM3)} / m³
            </dd>
          </div>
        </dl>

        <p className="text-xs text-text-muted">Đơn giá áp dụng theo hợp đồng đã chốt.</p>
      </div>
    </section>
  );
};

export default ContractFinancialSummaryCard;
