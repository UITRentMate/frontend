import React from 'react';

import stepsHeaderSvg from '@/assets/invoice-payment/steps-header.svg';
import zaloSendSvg from '@/assets/invoice-payment/zalo-send.svg';

import {
  INVOICE_PAYMENT_AS02_NOTICE,
  INVOICE_PAYMENT_GUIDE_STEPS,
} from '../constants';
import type { InvoicePaymentStepsCardProps } from '../types';

export const InvoicePaymentStepsCard: React.FC<InvoicePaymentStepsCardProps> = ({
  landlord,
  safeZaloUrl,
  onZaloAction,
}) => {
  const ctaClassName =
    'w-full rounded-sm bg-brand-500 hover:bg-brand-600 px-4 py-3 text-sm font-bold text-surface-card shadow-soft-xs inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

  return (
    <section
      aria-labelledby="payment-steps-heading"
      className="bg-surface-card border border-brand-200 rounded-md p-5 sm:p-6 flex flex-col gap-4 shadow-soft-xs"
    >
      <div className="border-b border-brand-200 pb-3 flex items-center gap-2">
        <img src={stepsHeaderSvg} alt="" aria-hidden="true" className="block shrink-0" />
        <h2 id="payment-steps-heading" className="font-heading text-base font-bold text-text-primary">
          Các bước thanh toán &amp; Xác nhận
        </h2>
      </div>

      <ol className="flex flex-col gap-3">
        {INVOICE_PAYMENT_GUIDE_STEPS.map((stepText, idx) => (
          <li key={stepText} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 size-6 rounded-pill bg-brand-500 text-surface-card text-[11px] font-bold flex items-center justify-center shrink-0"
            >
              {idx + 1}
            </span>
            <span className="text-sm leading-[21px] text-text-primary">{stepText}</span>
          </li>
        ))}
      </ol>

      <div className="pt-2 flex flex-col items-center gap-2">
        {safeZaloUrl ? (
          <a
            href={safeZaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onZaloAction(true)}
            className={ctaClassName}
          >
            <img src={zaloSendSvg} alt="" aria-hidden="true" className="block shrink-0" />
            <span>Gửi thông tin cho chủ trọ qua Zalo</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onZaloAction(false)}
            className={`${ctaClassName} cursor-pointer`}
          >
            <img src={zaloSendSvg} alt="" aria-hidden="true" className="block shrink-0" />
            <span>Gửi thông tin cho chủ trọ qua Zalo</span>
          </button>
        )}

        <p className="text-xs text-text-secondary text-center">Chủ trọ: {landlord.name}</p>
      </div>

      <p className="text-xs leading-[19.5px] text-text-muted">{INVOICE_PAYMENT_AS02_NOTICE}</p>
    </section>
  );
};

export default InvoicePaymentStepsCard;
