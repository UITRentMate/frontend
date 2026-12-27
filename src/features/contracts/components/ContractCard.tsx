import React from 'react';

import locationPinIcon from '@/assets/contracts/a8e47.svg';
import brandArrowIcon from '@/assets/contracts/0fe49.svg';
import neutralChevronIcon from '@/assets/contracts/9aa7d.svg';
import confirmCheckIcon from '@/assets/contracts/0d390.svg';
import { formatCurrency } from '@/utils';

import { CONTRACT_STATUS_META, CONTRACT_VIEWER_ROLE_META } from '../constants';
import { requiresContractTenantReview, resolveContractDepositMode } from '../utils/validation';
import type { ContractCardProps } from '../types';

export const ContractCard: React.FC<ContractCardProps> = ({ contract, onSelectContract }) => {
  const statusMeta = CONTRACT_STATUS_META[contract.status];
  const roleMeta = CONTRACT_VIEWER_ROLE_META[contract.viewerRole];
  const requiresReview = requiresContractTenantReview(contract);
  const depositMode = resolveContractDepositMode(contract);

  const cardSurfaceClass = requiresReview
    ? 'bg-surface-card border-2 border-brand-200'
    : contract.status === 'CANCELLED'
      ? 'bg-surface-card border border-border-subtle opacity-85'
      : 'bg-surface-card border border-border-subtle';

  return (
    <article
      className={`${cardSurfaceClass} rounded-lg p-5 shadow-soft-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-shadow hover:shadow-soft-sm`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-muted">
            Mã HĐ:{' '}
            <strong className="font-semibold text-text-secondary">{contract.contractCode}</strong>
          </span>
          <span className={`px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleMeta.badgeClassName}`}>
            {roleMeta.label}
          </span>
          {requiresReview && (
            <span className="px-2 py-0.5 rounded-xs bg-warning-soft border border-warning-border text-warning-text text-[11px] font-medium">
              Chờ kiểm tra thông tin
            </span>
          )}
        </div>

        <h2 className="text-base sm:text-lg font-heading font-bold text-text-primary leading-snug">
          {contract.roomTitle}
        </h2>

        <div className="flex items-start gap-1.5 text-sm text-text-muted">
          <img src={locationPinIcon} alt="" aria-hidden="true" className="mt-1 shrink-0" />
          <span className="leading-snug">{contract.address}</span>
        </div>

        <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
          <span>
            Chủ trọ: <strong className="font-medium text-text-primary">{contract.landlordName}</strong>
          </span>
          <span aria-hidden="true" className="text-text-disabled">
            •
          </span>
          {depositMode === 'PRESERVED_ACTIVE' && (
            <span>
              Tiền cọc bảo lưu:{' '}
              <strong className="font-semibold text-secondary-700">{formatCurrency(contract.depositAmount)}</strong>
            </span>
          )}
          {depositMode === 'PRESERVED_PENDING_SIGN' && (
            <span>
              Tiền cọc bảo lưu:{' '}
              <strong className="font-semibold text-warning-text">{formatCurrency(contract.depositAmount)}</strong>
            </span>
          )}
          {depositMode === 'EXPECTED_CONFIRMATION' && (
            <span className="w-full sm:w-auto">
              Tiền cọc dự kiến:{' '}
              <strong className="font-semibold text-text-primary">{formatCurrency(contract.depositAmount)}</strong>{' '}
              <span className="text-text-muted">(Chờ xác nhận)</span>
            </span>
          )}
          {depositMode === 'CO_RESIDENT_NOTE' && <span>Tiền cọc: Theo hồ sơ chủ hợp đồng</span>}
          {depositMode === 'SETTLED_NOTE' && <span>Tiền cọc: Đã hoàn tất đối soát</span>}
          {depositMode === 'REFUNDED_CANCELLED_NOTE' && <span>Tiền cọc: Đã xử lý hoàn hủy</span>}
          {depositMode === 'CLOSED_NO_DEPOSIT' && <span>Tiền cọc: Chưa ghi nhận thu cọc</span>}
        </div>
      </div>

      <div className="pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-border-subtle lg:pl-5 flex flex-col sm:flex-row lg:items-center gap-4 lg:gap-5 shrink-0">
        <div className="flex flex-col gap-0.5 lg:min-w-[235px]">
          <span className="text-[11px] font-medium uppercase tracking-wide text-text-muted">THỜI HẠN THUÊ</span>
          <span className="text-sm font-semibold text-text-primary">
            {contract.startDate} – {contract.endDate}{' '}
            <span className="font-normal text-text-muted">({contract.durationMonths} tháng)</span>
          </span>
        </div>

        <div className="sm:border-l sm:border-border-subtle sm:pl-5 flex flex-col gap-0.5 lg:min-w-[145px]">
          <span className="text-[11px] font-medium uppercase tracking-wide text-text-muted">GIÁ THUÊ CƠ BẢN</span>
          <div className="flex items-baseline gap-1">
            <strong className="text-base font-heading font-bold text-text-primary">{formatCurrency(contract.monthlyRent)}</strong>
            <span className="text-xs text-text-muted">/tháng</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 lg:min-w-[245px]">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
          >
            <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-pill ${statusMeta.dotClassName}`} />
            <span>{statusMeta.label}</span>
          </span>

          {requiresReview ? (
            <button
              type="button"
              aria-label={`Kiểm tra và xác nhận hợp đồng ${contract.contractCode}`}
              onClick={() => onSelectContract(contract)}
              className="px-3.5 py-2 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-soft-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>Kiểm tra &amp; Xác nhận</span>
              <img src={confirmCheckIcon} alt="" aria-hidden="true" className="shrink-0" />
            </button>
          ) : contract.status === 'ACTIVE' ? (
            <button
              type="button"
              aria-label={`Xem chi tiết hợp đồng ${contract.contractCode}`}
              onClick={() => onSelectContract(contract)}
              className="px-3.5 py-2 rounded-sm border border-brand-500 bg-surface-card hover:bg-brand-50 text-brand-500 text-sm font-semibold inline-flex items-center gap-1.5 shadow-soft-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>Xem chi tiết</span>
              <img src={brandArrowIcon} alt="" aria-hidden="true" className="shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Xem chi tiết hợp đồng ${contract.contractCode}`}
              onClick={() => onSelectContract(contract)}
              className="px-3.5 py-2 rounded-sm border border-border-subtle bg-surface-card hover:bg-canvas text-text-secondary text-sm font-semibold inline-flex items-center gap-1.5 shadow-soft-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>Xem chi tiết</span>
              <img src={neutralChevronIcon} alt="" aria-hidden="true" className="shrink-0" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ContractCard;
