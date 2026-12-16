import React from 'react';

import policyInfoSvg from '@/assets/co-resident-detail/policy-info.svg';

import { CO_RESIDENT_GOVERNANCE_CALLOUT } from '../constants';

export const CoResidentPolicyCallout: React.FC = () => {
  return (
    <aside
      aria-label={CO_RESIDENT_GOVERNANCE_CALLOUT.title}
      className="bg-surface-card border border-border-subtle rounded-lg p-4 sm:p-5 shadow-soft-xs flex items-start gap-3"
    >
      <img src={policyInfoSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-sm font-semibold text-text-primary">
          {CO_RESIDENT_GOVERNANCE_CALLOUT.title}
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          {CO_RESIDENT_GOVERNANCE_CALLOUT.description}
        </p>
      </div>
    </aside>
  );
};

export default CoResidentPolicyCallout;
