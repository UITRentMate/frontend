import React from 'react';

import historyEmptySvg from '@/assets/invoice-detail/history-empty.svg';
import { formatCurrency } from '@/utils';

import { CheckCircle2Icon } from '@/components/ui/icons';

import { PAYMENT_PROOF_STATUS_META } from '../constants';
import type { InvoicePaymentHistoryCardProps } from '../types';

export const InvoicePaymentHistoryCard: React.FC<InvoicePaymentHistoryCardProps> = ({
  paymentProofs,
  onOpenPaymentHistory,
}) => {
  return (
    <section
      aria-labelledby="invoice-payment-history-heading"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="pb-3.5 border-b border-border-subtle flex items-center justify-between gap-3">
        <h2
          id="invoice-payment-history-heading"
          className="text-base font-heading font-bold text-text-primary"
        >
          Lịch sử giao dịch thanh toán
        </h2>
        <span className="text-xs text-text-muted shrink-0">Ghi nhận đối soát</span>
      </div>

      {paymentProofs.length === 0 ? (
        <div className="w-full bg-canvas/65 border border-dashed border-border-subtle rounded-sm px-4 py-6 flex flex-col items-center justify-center gap-2 text-center">
          <img src={historyEmptySvg} alt="" aria-hidden="true" className="block shrink-0" />
          <p className="text-xs sm:text-sm font-medium text-text-secondary">
            Chưa có giao dịch thanh toán nào được ghi nhận cho hóa đơn này.
          </p>
          <button
            type="button"
            onClick={onOpenPaymentHistory}
            className="mt-2 text-xs font-semibold text-brand-500 hover:text-brand-600 hover:underline cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
          >
            Xem toàn bộ lịch sử thanh toán hóa đơn →
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-3">
            {paymentProofs.map((proof) => {
              const proofMeta = PAYMENT_PROOF_STATUS_META[proof.status];
              const displayAmount = proof.confirmedAmount ?? proof.amountReported;

              return (
                <li
                  key={proof.id}
                  className="p-3.5 rounded-sm border border-border-subtle bg-canvas/45 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-xs sm:text-sm font-semibold text-text-primary">
                        {proof.installmentLabel}
                      </span>
                      <span className="text-xs text-text-muted">
                        Gửi chứng từ: {proof.submittedAt}
                      </span>
                      {proof.reviewedAt && proof.status === 'CONFIRMED' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary-700">
                          <CheckCircle2Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>Xác nhận: {proof.reviewedAt}</span>
                        </span>
                      )}
                      {proof.reviewedAt && proof.status === 'REJECTED' && (
                        <span className="text-xs text-danger">
                          Phản hồi đối soát: {proof.reviewedAt}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:items-end gap-1 shrink-0">
                      <strong className="text-sm font-heading font-bold text-text-primary">
                        {formatCurrency(displayAmount)}
                      </strong>
                      <span
                        className={`w-fit inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-[11px] font-semibold ${proofMeta.pillClassName}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-pill shrink-0 ${proofMeta.dotClassName}`}
                        />
                        <span>{proofMeta.label}</span>
                      </span>
                      <span className="text-[11px] text-text-muted">{proofMeta.subLabel}</span>
                    </div>
                  </div>

                  {proof.note && (
                    <p className="text-xs text-text-secondary leading-snug">{proof.note}</p>
                  )}

                  {proof.status === 'REJECTED' && proof.rejectionReason && (
                    <p className="p-2 rounded-xs bg-danger-soft border border-danger-border text-xs text-danger leading-snug">
                      Lý do từ chối: {proof.rejectionReason}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={onOpenPaymentHistory}
              className="text-xs font-semibold text-brand-500 hover:text-brand-600 hover:underline cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
            >
              Xem toàn bộ lịch sử thanh toán hóa đơn →
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default InvoicePaymentHistoryCard;
