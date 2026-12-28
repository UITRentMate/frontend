import React from 'react';

import { isoDateToDmy } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { formatCurrency } from '@/utils';

import { CONTRACT_STATUS_META } from '../constants';
import { requiresContractTenantReview, resolveContractDepositMode } from '../utils/validation';
import type { ContractCardProps } from '../types';

export const ContractCard: React.FC<ContractCardProps> = ({ contract, onSelectContract }) => {
  const statusMeta = CONTRACT_STATUS_META[contract.status];
  const requiresReview = requiresContractTenantReview(contract);
  const depositMode = resolveContractDepositMode(contract);
  const isCoResident = contract.viewerRole === 'CO_RESIDENT';
  const startDmy = /^\d{4}-\d{2}-\d{2}$/.test(contract.startDate)
    ? isoDateToDmy(contract.startDate)
    : contract.startDate;
  const endDmy = /^\d{4}-\d{2}-\d{2}$/.test(contract.endDate)
    ? isoDateToDmy(contract.endDate)
    : contract.endDate;

  const depositSummary = (() => {
    switch (depositMode) {
      case 'PRESERVED_ACTIVE':
      case 'PRESERVED_PENDING_SIGN':
        return `Cọc ${formatCurrency(contract.depositAmount)}`;
      case 'EXPECTED_CONFIRMATION':
        return `Cọc dự kiến ${formatCurrency(contract.depositAmount)}`;
      case 'CO_RESIDENT_NOTE':
        return 'Cọc theo chủ hợp đồng';
      case 'SETTLED_NOTE':
        return 'Đã đối soát cọc';
      case 'REFUNDED_CANCELLED_NOTE':
        return 'Đã xử lý hoàn hủy';
      case 'CLOSED_NO_DEPOSIT':
      default:
        return contract.status === 'TERMINATED'
          ? 'Đã kết thúc hợp đồng'
          : 'Chưa ghi nhận cọc';
    }
  })();

  const rowSurfaceClass = requiresReview
    ? 'border-l-2 border-l-brand-500 bg-brand-50/20 hover:bg-brand-50/35'
    : contract.status === 'CANCELLED'
      ? 'opacity-75 hover:bg-zinc-50/70'
      : 'hover:bg-zinc-50/70';

  return (
    <article
      className={`${rowSurfaceClass} px-5 py-4 transition-colors grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(190px,1fr)_minmax(130px,0.75fr)_minmax(230px,1fr)] lg:items-center lg:gap-4`}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h2 className="font-heading text-[15px] font-semibold tracking-tight text-text-primary">
            {contract.roomTitle}
          </h2>
          {isCoResident && (
            <span className="text-xs font-medium text-text-muted">· Người ở cùng</span>
          )}
        </div>
        <p className="truncate text-[13px] text-text-muted">{contract.address}</p>
        <p className="truncate text-xs text-text-secondary">
          Chủ trọ: {contract.landlordName} ·{' '}
          <span className="tabular-nums">{depositSummary}</span>
        </p>
      </div>

      <div className="flex flex-col gap-0.5 text-sm">
        <span className="text-xs text-text-muted lg:hidden">Thời hạn thuê</span>
        <span className="font-medium text-text-primary tabular-nums whitespace-nowrap">
          {startDmy} – {endDmy}
        </span>
        <span className="text-xs text-text-muted tabular-nums">
          {contract.durationMonths} tháng
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 lg:flex-col lg:items-end lg:gap-0.5">
        <span className="text-xs text-text-muted lg:hidden">Giá thuê / tháng</span>
        <strong className="font-heading text-sm font-semibold text-text-primary tabular-nums whitespace-nowrap">
          {formatCurrency(contract.monthlyRent)}
        </strong>
        <span className="hidden text-xs text-text-muted lg:inline">/tháng</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-100 lg:border-t-0 lg:pt-0 lg:justify-end">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary whitespace-nowrap">
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 rounded-full ${statusMeta.dotClassName}`}
          />
          <span>{statusMeta.label}</span>
        </span>

        {requiresReview ? (
          <button
            type="button"
            aria-label={`Kiểm tra và xác nhận hợp đồng ${contract.contractCode}`}
            onClick={() => onSelectContract(contract)}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 whitespace-nowrap"
          >
            Xác nhận
          </button>
        ) : (
          <button
            type="button"
            aria-label={`Xem chi tiết hợp đồng ${contract.contractCode}`}
            onClick={() => onSelectContract(contract)}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand-300 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 whitespace-nowrap"
          >
            Xem chi tiết
          </button>
        )}
      </div>
    </article>
  );
};

export default ContractCard;
