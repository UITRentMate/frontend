import React from 'react';

import businessNoteInfoSvg from '@/assets/invoices/business-note-info.svg';

import { INVOICE_PAYMENT_RECONCILIATION_NOTICE } from '../constants';

export const InvoicesBusinessNotice: React.FC = () => {
  return (
    <aside
      aria-label={INVOICE_PAYMENT_RECONCILIATION_NOTICE.title}
      className="w-full bg-brand-50 border border-brand-200 rounded-lg p-4 flex items-start gap-3"
    >
      <img
        src={businessNoteInfoSvg}
        alt=""
        aria-hidden="true"
        className="mt-0.5 block shrink-0"
      />
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-sm font-bold text-text-primary">
          {INVOICE_PAYMENT_RECONCILIATION_NOTICE.title}
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          {INVOICE_PAYMENT_RECONCILIATION_NOTICE.leadText}
          <strong className="font-semibold text-text-primary">
            {INVOICE_PAYMENT_RECONCILIATION_NOTICE.highlightedStatus}
          </strong>
          {INVOICE_PAYMENT_RECONCILIATION_NOTICE.tailText}
        </p>
      </div>
    </aside>
  );
};

export default InvoicesBusinessNotice;
