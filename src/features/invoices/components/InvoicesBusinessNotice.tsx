import React from 'react';

import { InfoIcon } from '@/components/ui/icons';

import { INVOICE_PAYMENT_RECONCILIATION_NOTICE } from '../constants';

export const InvoicesBusinessNotice: React.FC = () => {
  return (
    <aside
      aria-label={INVOICE_PAYMENT_RECONCILIATION_NOTICE.title}
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 sm:p-5 shadow-soft-xs flex items-start gap-3"
    >
      <span aria-hidden="true" className="mt-0.5 text-text-muted shrink-0">
        <InfoIcon className="w-4 h-4" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-sm font-semibold text-text-primary">
          {INVOICE_PAYMENT_RECONCILIATION_NOTICE.title}
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          {INVOICE_PAYMENT_RECONCILIATION_NOTICE.description}
        </p>
      </div>
    </aside>
  );
};

export default InvoicesBusinessNotice;
