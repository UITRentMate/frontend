import React from 'react';

import arrowRightSmSvg from '@/assets/contract-detail/arrow-right-sm.svg';
import coResidentsSvg from '@/assets/contract-detail/co-residents.svg';

import { formatCoResidentCountLabel } from '../utils/validation';
import type { ContractCoResidentsRowProps } from '../types';

export const ContractCoResidentsRow: React.FC<ContractCoResidentsRowProps> = ({
  room,
  coResidents,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="pt-3.5 pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
      <dt className="text-sm sm:text-base text-text-secondary sm:w-56 shrink-0">Người ở cùng</dt>
      <dd className="flex-1 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <img src={coResidentsSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span className="text-sm sm:text-base font-medium text-text-primary">
            {formatCoResidentCountLabel(coResidents.length)}
          </span>
          <span className="text-sm sm:text-base text-text-muted">
            (Đang ở {room.currentOccupants}/{room.maxOccupants} người tối đa)
          </span>
        </div>

        {coResidents.length > 0 && (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={isExpanded}
              aria-controls="contract-co-residents-list"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-600 w-fit cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>{isExpanded ? 'Ẩn danh sách người ở cùng' : 'Xem người ở cùng'}</span>
              <img src={arrowRightSmSvg} alt="" aria-hidden="true" className="shrink-0" />
            </button>

            {isExpanded && (
              <ul
                id="contract-co-residents-list"
                className="bg-canvas border border-border-subtle rounded-sm p-3 flex flex-col gap-2"
              >
                {coResidents.map((member) => (
                  <li
                    key={member.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-text-primary">{member.name}</span>
                    <span className="text-text-muted">
                      {member.relationshipLabel} • Từ {member.joinedDate}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </dd>
    </div>
  );
};

export default ContractCoResidentsRow;
