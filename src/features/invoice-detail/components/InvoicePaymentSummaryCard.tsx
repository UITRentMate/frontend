import React from 'react';

import calloutInfoSvg from '@/assets/invoice-detail/callout-info.svg';
import ctaPayCardSvg from '@/assets/invoice-detail/cta-pay-card.svg';
import { formatCurrency } from '@/utils';

import { INVOICE_DETAIL_STATUS_META, INVOICE_PAYMENT_WORKFLOW_NOTE } from '../constants';
import { formatPaymentStatusBoxSummary } from '../utils/validation';
import type { InvoicePaymentSummaryCardProps } from '../types';

export const InvoicePaymentSummaryCard: React.FC<InvoicePaymentSummaryCardProps> = ({
  invoice,
  payableTotal,
  actionState,
  onPayInvoice,
}) => {
  const statusMeta = INVOICE_DETAIL_STATUS_META[invoice.status];
  const statusBoxSummary = formatPaymentStatusBoxSummary(invoice);

  return (
    <aside
      aria-labelledby="invoice-payment-summary-heading"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="pb-3.5 border-b border-border-subtle">
        <h2
          id="invoice-payment-summary-heading"
          className="text-base font-heading font-bold text-text-primary"
        >
          Tổng kết thanh toán
        </h2>
      </div>

      <dl className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <dt className="text-text-secondary">Tổng tiền hóa đơn:</dt>
          <dd className="font-semibold text-text-primary">{formatCurrency(payableTotal)}</dd>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <dt className="text-text-secondary">Đã thanh toán (Chủ trọ xác nhận):</dt>
          <dd className="font-medium text-text-secondary">
            {formatCurrency(invoice.paidAmount)}
          </dd>
        </div>

        <div aria-hidden="true" className="my-1 border-t border-border-subtle" />

        <div className="flex flex-col gap-1">
          <dt className="text-xs font-heading font-bold uppercase tracking-wider text-text-secondary">
            CÒN NỢ CẦN THANH TOÁN:
          </dt>
          <dd
            className={`text-2xl leading-8 font-heading font-bold text-right ${statusMeta.remainingTextClass}`}
          >
            {formatCurrency(invoice.remainingAmount)}
          </dd>
        </div>

        <div className="mt-1 p-3 rounded-sm bg-canvas/75 border border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
          <dt className="text-text-muted">Trạng thái thanh toán:</dt>
          <dd className={`font-bold ${statusMeta.summaryStatusClass}`}>{statusBoxSummary}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled={!actionState.canPay}
          onClick={onPayInvoice}
          className={`w-full py-3 px-4 rounded-sm inline-flex items-center justify-center gap-2 text-sm font-semibold text-surface-card shadow-soft-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
            actionState.canPay
              ? 'bg-brand-500 hover:bg-brand-600 cursor-pointer button-press'
              : 'bg-text-disabled opacity-80 cursor-not-allowed'
          }`}
        >
          <img src={ctaPayCardSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <span>{actionState.buttonLabel}</span>
        </button>

        {actionState.disabledReason && (
          <p className="text-xs text-text-muted text-center leading-snug">
            {actionState.disabledReason}
          </p>
        )}
      </div>

      <div className="p-4 rounded-sm bg-settled-soft/70 border border-settled-border flex items-start gap-2.5">
        <img src={calloutInfoSvg} alt="" aria-hidden="true" className="mt-0.5 block shrink-0" />
        <div className="flex flex-col gap-1 text-xs leading-relaxed">
          <strong className="font-semibold text-text-primary">Lưu ý:</strong>
          <p className="text-text-secondary">{INVOICE_PAYMENT_WORKFLOW_NOTE}</p>
        </div>
      </div>
    </aside>
  );
};

export default InvoicePaymentSummaryCard;
