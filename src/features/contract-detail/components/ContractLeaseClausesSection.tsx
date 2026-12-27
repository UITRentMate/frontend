import React from 'react';
import { ChevronDown } from 'lucide-react';

import type { ContractLeaseClausesSectionProps } from '../types';

export const ContractLeaseClausesSection: React.FC<ContractLeaseClausesSectionProps> = ({
  leaseTerms,
  isFullClausesExpanded,
  onToggleFullClauses,
}) => {
  return (
    <section
      aria-labelledby="lease-clauses-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col gap-3"
    >
      <h2
        id="lease-clauses-heading"
        className="text-base font-bold tracking-tight text-ink"
      >
        Thời hạn &amp; Điều khoản
      </h2>

      <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-muted">Ngày bắt đầu</dt>
          <dd className="font-semibold text-ink tabular-nums">{leaseTerms.startDate}</dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-muted">Ngày kết thúc</dt>
          <dd className="font-semibold text-ink tabular-nums">{leaseTerms.endDate}</dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-muted">Thời hạn thuê</dt>
          <dd className="font-semibold text-ink tabular-nums">
            {leaseTerms.durationMonths} tháng
          </dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-muted">Ngày ký hợp đồng</dt>
          <dd className="font-semibold text-ink tabular-nums">
            {leaseTerms.paperSignedDate ?? 'Đang hoàn tất ký kết'}
          </dd>
        </div>
      </dl>

      {leaseTerms.fullClauses.length > 0 && (
        <div className="border-t border-zinc-200 pt-3 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onToggleFullClauses}
            aria-expanded={isFullClausesExpanded}
            aria-controls="contract-full-clauses"
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
          >
            <span>
              {isFullClausesExpanded
                ? 'Thu gọn điều khoản & nội quy'
                : 'Xem đầy đủ điều khoản & nội quy'}
            </span>
            <ChevronDown
              className={`size-3.5 transition-transform ${isFullClausesExpanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {isFullClausesExpanded && (
            <div
              id="contract-full-clauses"
              className="rounded-lg bg-[#FAFAFA] p-4 flex flex-col gap-2 text-xs sm:text-sm text-muted leading-relaxed"
            >
              {leaseTerms.fullClauses.map((clause, index) => (
                <p key={`full-clause-${index}`}>{clause}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default ContractLeaseClausesSection;
