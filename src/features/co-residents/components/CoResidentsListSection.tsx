import React from 'react';

import { formatCoResidentCountBadge } from '../utils/validation';
import { CoResidentCard } from './CoResidentCard';
import { CoResidentsEmptyState } from './CoResidentsEmptyState';
import type { CoResidentsListSectionProps } from '../types';

export const CoResidentsListSection: React.FC<CoResidentsListSectionProps> = ({
  contractId,
  coResidents,
  expandedMemberId,
  onToggleMemberDetail,
}) => {
  return (
    <section aria-labelledby="co-residents-members-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5 px-1">
        <h2
          id="co-residents-members-heading"
          className="font-heading text-lg font-bold text-text-primary"
        >
          Thành viên ở cùng
        </h2>
        <span className="bg-brand-50 border border-brand-100 rounded-pill px-3 py-0.5 font-heading text-xs font-semibold text-brand-500">
          {formatCoResidentCountBadge(coResidents.length)}
        </span>
      </div>

      {coResidents.length === 0 ? (
        <CoResidentsEmptyState contractId={contractId} />
      ) : (
        <ul className="flex flex-col gap-3">
          {coResidents.map((member) => (
            <li key={member.id}>
              <CoResidentCard
                member={member}
                isExpanded={expandedMemberId === member.id}
                onToggleDetail={onToggleMemberDetail}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default CoResidentsListSection;
