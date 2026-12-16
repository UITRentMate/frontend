import React from 'react';

import chevronDownSmSvg from '@/assets/contract-detail/chevron-down-sm.svg';
import clausesGavelSvg from '@/assets/contract-detail/clauses-gavel.svg';
import sectionClausesSvg from '@/assets/contract-detail/section-clauses.svg';

import type { ContractLeaseClausesSectionProps } from '../types';

export const ContractLeaseClausesSection: React.FC<ContractLeaseClausesSectionProps> = ({
  leaseTerms,
  isFullClausesExpanded,
  onToggleFullClauses,
}) => {
  return (
    <section
      aria-labelledby="lease-clauses-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      <div className="border-b border-border-subtle pb-4 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-sm bg-brand-50 flex items-center justify-center shrink-0">
          <img src={sectionClausesSvg} alt="" aria-hidden="true" className="shrink-0" />
        </div>
        <h2 id="lease-clauses-heading" className="text-base font-semibold text-text-primary">
          Thời hạn &amp; Điều khoản thuê
        </h2>
      </div>

      <dl className="flex flex-col divide-y divide-border-subtle/70">
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-sm sm:text-base text-text-secondary">Ngày bắt đầu</dt>
          <dd className="text-sm sm:text-base font-semibold text-text-primary">
            {leaseTerms.startDate}
          </dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-sm sm:text-base text-text-secondary">Ngày kết thúc</dt>
          <dd className="text-sm sm:text-base font-semibold text-text-primary">
            {leaseTerms.endDate}
          </dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-sm sm:text-base text-text-secondary">Thời hạn thuê</dt>
          <dd className="text-sm sm:text-base font-semibold text-brand-500">
            {leaseTerms.durationMonths} Tháng
          </dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-sm sm:text-base text-text-secondary">Ký kết văn bản giấy</dt>
          <dd className="text-sm sm:text-base font-semibold text-text-primary">
            {leaseTerms.paperSignedDate ?? 'Đang hoàn tất ký kết'}
          </dd>
        </div>
      </dl>

      <div className="border-t border-border-subtle pt-4 flex flex-col gap-3">
        <div className="flex items-center gap-1.5">
          <img src={clausesGavelSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h3 className="text-sm font-semibold text-text-primary">
            Tóm tắt điều khoản &amp; nội quy hợp đồng
          </h3>
        </div>

        <ul className="list-disc pl-5 flex flex-col gap-2 text-sm sm:text-base text-text-secondary leading-relaxed">
          {leaseTerms.summaryClauses.map((clause, index) => (
            <li key={`summary-clause-${index}`}>{clause}</li>
          ))}
        </ul>

        {leaseTerms.fullClauses.length > 0 && (
          <div className="pt-1 flex flex-col gap-3">
            <button
              type="button"
              onClick={onToggleFullClauses}
              aria-expanded={isFullClausesExpanded}
              aria-controls="contract-full-clauses"
              className="bg-brand-50 hover:bg-brand-100/70 border border-border-subtle rounded-sm px-3.5 py-2.5 flex items-center justify-between w-full text-xs font-semibold text-brand-500 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>
                {isFullClausesExpanded
                  ? 'Thu gọn điều khoản & nội quy hợp đồng'
                  : 'Xem đầy đủ điều khoản & nội quy hợp đồng'}
              </span>
              <img
                src={chevronDownSmSvg}
                alt=""
                aria-hidden="true"
                className={`shrink-0 transition-transform ${isFullClausesExpanded ? 'rotate-180' : ''}`}
              />
            </button>

            {isFullClausesExpanded && (
              <div
                id="contract-full-clauses"
                className="bg-canvas border border-border-subtle rounded-sm p-4 flex flex-col gap-2 text-xs sm:text-sm text-text-secondary leading-relaxed"
              >
                {leaseTerms.fullClauses.map((clause, index) => (
                  <p key={`full-clause-${index}`}>{clause}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default ContractLeaseClausesSection;
