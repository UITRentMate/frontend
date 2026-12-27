import React from 'react';

import { formatCurrency } from '@/utils';

import { CONTRACT_DEPOSIT_STATUS_LABELS } from '../constants';
import {
  calculateContractMonthlyFixedTotal,
  calculateServiceFeesTotal,
} from '../utils/validation';
import type { ContractDepositRecordStatus, ContractFinancialSummaryCardProps } from '../types';

const DEPOSIT_DOT_STYLES: Record<ContractDepositRecordStatus, string> = {
  COLLECTED: 'bg-emerald-500',
  AWAITING_DEPOSIT: 'bg-amber-500',
  REFUNDED: 'bg-slate-400',
};

export const ContractFinancialSummaryCard: React.FC<ContractFinancialSummaryCardProps> = ({
  financials,
}) => {
  const serviceFeeTotal = calculateServiceFeesTotal(financials.serviceFees);
  const monthlyFixedTotal = calculateContractMonthlyFixedTotal(
    financials.monthlyRent,
    financials.serviceFees
  );
  const depositDotStyle = DEPOSIT_DOT_STYLES[financials.depositStatus];
  const depositStatusLabel = CONTRACT_DEPOSIT_STATUS_LABELS[financials.depositStatus];

  return (
    <section
      aria-labelledby="contract-financials-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col gap-4"
    >
      <h2
        id="contract-financials-heading"
        className="text-base font-bold tracking-tight text-ink"
      >
        Chi phí hợp đồng
      </h2>

      <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
        <div className="py-2.5 flex items-center justify-between gap-2">
          <dt className="text-muted">Tiền thuê</dt>
          <dd className="font-semibold text-ink tabular-nums">
            {formatCurrency(financials.monthlyRent)}{' '}
            <span className="text-xs font-normal text-muted">/tháng</span>
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <dt className="text-muted">
            Phí dịch vụ
            {financials.serviceFees.length > 0 && (
              <span className="ml-1 text-xs text-soft">
                ({financials.serviceFees.map((f) => f.name).join(', ')})
              </span>
            )}
          </dt>
          <dd className="shrink-0 font-semibold text-ink tabular-nums">
            {formatCurrency(serviceFeeTotal)}{' '}
            <span className="text-xs font-normal text-muted">/tháng</span>
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <dt className="font-semibold text-ink">Tổng cố định</dt>
          <dd className="text-base font-bold text-brand tabular-nums">
            {formatCurrency(monthlyFixedTotal)}
            <span className="text-xs font-normal text-muted"> /tháng</span>
          </dd>
        </div>
      </dl>

      <div className="border-t border-zinc-200 pt-3.5 space-y-1 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Tiền đặt cọc</span>
          <strong className="font-semibold text-ink tabular-nums">
            {formatCurrency(financials.depositAmount)}{' '}
            <span className="text-xs font-normal text-muted">
              ({financials.depositMonthsEquivalent} tháng)
            </span>
          </strong>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${depositDotStyle}`} />
          <span>{depositStatusLabel}</span>
        </p>
      </div>

      <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted">Điện</dt>
          <dd className="font-semibold text-ink tabular-nums">
            {formatCurrency(financials.electricityRatePerKwh)} / kWh
          </dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted">Nước</dt>
          <dd className="font-semibold text-ink tabular-nums">
            {formatCurrency(financials.waterRatePerM3)} / m³
          </dd>
        </div>
      </dl>
    </section>
  );
};

export default ContractFinancialSummaryCard;
