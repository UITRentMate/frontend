import React from 'react';

import chatLandlordSvg from '@/assets/contract-confirmation/chat-landlord.svg';
import sectionContractDocSvg from '@/assets/contract-confirmation/section-contract-doc.svg';
import { formatCurrency } from '@/utils';

import { formatOccupantCountLabel } from '../utils/validation';
import { ContractClausesAccordion } from './ContractClausesAccordion';
import type { ContractInfoReviewCardProps } from '../types';

export const ContractInfoReviewCard: React.FC<ContractInfoReviewCardProps> = ({
  room,
  landlord,
  primaryTenantName,
  leaseSummary,
  isFullClausesExpanded,
  onToggleFullClauses,
  onMessageLandlord,
}) => {
  const coResidentDisplay =
    leaseSummary.coResidentNames.length > 0
      ? leaseSummary.coResidentNames.join(', ')
      : 'Không có';

  return (
    <section
      aria-labelledby="contract-info-review-heading"
      className="bg-surface-card border border-border-subtle rounded-lg overflow-hidden shadow-soft-xs flex flex-col"
    >
      <div className="bg-canvas/70 border-b border-border-subtle px-5 sm:px-6 py-4 flex items-center gap-2">
        <img src={sectionContractDocSvg} alt="" aria-hidden="true" className="shrink-0" />
        <h2 id="contract-info-review-heading" className="text-base font-semibold text-text-primary">
          Thông tin hợp đồng &amp; Phòng thuê
        </h2>
      </div>

      <dl className="px-5 sm:px-6 flex flex-col divide-y divide-border-subtle/70 text-sm">
        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Tên phòng</dt>
          <dd className="font-semibold text-text-primary sm:text-right">{room.title}</dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Địa chỉ bàn giao</dt>
          <dd className="font-medium text-text-primary sm:text-right">{room.address}</dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Bên cho thuê (Chủ trọ)</dt>
          <dd className="flex flex-wrap items-center sm:justify-end gap-3">
            <span className="font-semibold text-text-primary">{landlord.name}</span>
            <button
              type="button"
              onClick={onMessageLandlord}
              className="bg-brand-50 hover:bg-brand-100 text-brand-500 text-xs font-medium px-3 py-1 rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <img src={chatLandlordSvg} alt="" aria-hidden="true" className="shrink-0" />
              <span>Nhắn tin trao đổi</span>
            </button>
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Bên thuê (Chủ hợp đồng)</dt>
          <dd className="font-semibold text-text-primary sm:text-right">{primaryTenantName}</dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Thời hạn thuê</dt>
          <dd className="font-medium text-text-primary sm:text-right">
            <span>
              {leaseSummary.startDate} – {leaseSummary.endDate}{' '}
            </span>
            <span className="font-normal text-text-muted">({leaseSummary.durationMonths} tháng)</span>
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Số người cư trú đăng ký</dt>
          <dd className="font-semibold text-text-primary sm:text-right">
            {formatOccupantCountLabel(leaseSummary.registeredOccupantsCount)}
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Người ở cùng</dt>
          <dd className="font-semibold text-text-primary sm:text-right">{coResidentDisplay}</dd>
        </div>

        <div className="py-3.5 -mx-5 sm:-mx-6 px-5 sm:px-6 bg-brand-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="font-medium text-text-primary sm:w-52 shrink-0">Tiền thuê cơ bản</dt>
          <dd className="font-bold text-brand-500 text-base sm:text-right">
            {formatCurrency(leaseSummary.monthlyRent)} / tháng
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="flex flex-col gap-0.5">
            <span className="text-text-muted">Tiền cọc bảo lưu hợp đồng</span>
            <span className="text-xs italic text-warning-text">{leaseSummary.depositPolicyNote}</span>
          </dt>
          <dd className="font-bold text-text-primary sm:text-right shrink-0">
            {formatCurrency(leaseSummary.depositAmount)}
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <dt className="text-text-muted sm:w-52 shrink-0">Phí dịch vụ cố định</dt>
          <dd className="font-semibold text-text-primary sm:text-right">
            {formatCurrency(leaseSummary.fixedServiceFeeTotal)} / tháng
          </dd>
        </div>
      </dl>

      <ContractClausesAccordion
        summaryClauses={leaseSummary.summaryClauses}
        fullClauses={leaseSummary.fullClauses}
        isExpanded={isFullClausesExpanded}
        onToggle={onToggleFullClauses}
      />
    </section>
  );
};

export default ContractInfoReviewCard;
