import React from 'react';

import chevronDownSvg from '@/assets/contract-confirmation/chevron-down.svg';
import clauseCheckSvg from '@/assets/contract-confirmation/clause-check.svg';
import clausesGavelSvg from '@/assets/contract-confirmation/clauses-gavel.svg';

import type { ContractClausesAccordionProps } from '../types';

export const ContractClausesAccordion: React.FC<ContractClausesAccordionProps> = ({
  summaryClauses,
  fullClauses,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="bg-canvas/70 border-t border-border-subtle px-5 sm:px-6 py-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src={clausesGavelSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h3 className="text-sm font-bold text-text-primary">
            Điều khoản &amp; nội quy hợp đồng
          </h3>
        </div>

        {fullClauses.length > 0 && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls="confirmation-full-clauses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:text-brand-600 cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <span>
              {isExpanded
                ? 'Thu gọn điều khoản & nội quy'
                : 'Xem đầy đủ điều khoản & nội quy'}
            </span>
            <img
              src={chevronDownSvg}
              alt=""
              aria-hidden="true"
              className={`shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      <ul className="flex flex-col gap-1.5">
        {summaryClauses.map((clause, index) => (
          <li
            key={`summary-clause-${index}`}
            className="flex items-start gap-2 text-xs text-text-secondary leading-relaxed"
          >
            <img src={clauseCheckSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>{clause}</span>
          </li>
        ))}
      </ul>

      {isExpanded && fullClauses.length > 0 && (
        <div
          id="confirmation-full-clauses"
          className="bg-surface-card border border-border-subtle rounded-sm p-3.5 mt-1 flex flex-col gap-2 text-xs text-text-secondary leading-relaxed"
        >
          {fullClauses.map((clause, index) => (
            <p key={`full-clause-${index}`}>{clause}</p>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContractClausesAccordion;
