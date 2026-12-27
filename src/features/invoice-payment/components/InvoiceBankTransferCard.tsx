import React from 'react';

import bankCardHeaderSvg from '@/assets/invoice-payment/bank-card-header.svg';
import copyFieldSvg from '@/assets/invoice-payment/copy-field.svg';
import qrIllustrationSvg from '@/assets/invoice-payment/qr-illustration.svg';
import { formatCurrency } from '@/utils';

import { INVOICE_PAYMENT_PARTIAL_NOTE } from '../constants';
import { formatRawTransferAmount } from '../utils/validation';
import type {
  InvoiceBankTransferCardProps,
  InvoicePaymentCopyField,
} from '../types';

export const InvoiceBankTransferCard: React.FC<InvoiceBankTransferCardProps> = ({
  bankAccount,
  remainingAmount,
  transferContent,
  copiedField,
  copyAnnouncement,
  onCopyField,
}) => {
  const rawTransferAmount = formatRawTransferAmount(remainingAmount);

  const renderCopyButton = (
    field: InvoicePaymentCopyField,
    rawValue: string,
    fieldLabel: string
  ) => {
    const isCopied = copiedField === field;
    return (
      <button
        type="button"
        onClick={() => onCopyField(field, rawValue, fieldLabel)}
        aria-label={isCopied ? `Đã sao chép ${fieldLabel}` : `Sao chép ${fieldLabel}`}
        className={`inline-flex items-center gap-1 rounded-xs border px-2.5 py-1.5 text-[11px] leading-[14px] font-medium shadow-soft-xs transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
          isCopied
            ? 'bg-secondary-50 border-success-border text-secondary-700 font-semibold'
            : 'bg-surface-card border-brand-200 text-text-primary hover:bg-brand-50'
        }`}
      >
        {!isCopied && <img src={copyFieldSvg} alt="" aria-hidden="true" className="block shrink-0" />}
        <span>{isCopied ? 'Đã sao chép' : 'Sao chép'}</span>
      </button>
    );
  };

  return (
    <section
      aria-labelledby="bank-transfer-heading"
      className="bg-surface-card border border-brand-200 rounded-md p-5 sm:p-6 flex flex-col gap-4 shadow-soft-xs"
    >
      <div className="border-b border-brand-200 pb-3 flex items-center gap-2">
        <img src={bankCardHeaderSvg} alt="" aria-hidden="true" className="block shrink-0" />
        <h2 id="bank-transfer-heading" className="font-heading text-base font-bold text-text-primary">
          Thông tin chuyển khoản ngân hàng
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
        <div className="w-full sm:w-[240px] shrink-0 bg-canvas border border-brand-200 rounded-sm p-3 flex flex-col items-center gap-2">
          <div className="size-[176px] bg-surface-card border border-brand-200 rounded-xs p-[5px] flex items-center justify-center">
            <img
              src={bankAccount.qrImageUrl || qrIllustrationSvg}
              alt={
                bankAccount.qrImageUrl
                  ? `Mã QR chuyển khoản ${bankAccount.bankShortName}`
                  : 'Mã QR chuyển khoản minh họa'
              }
              className="size-full object-contain"
            />
          </div>

          <div className="flex flex-col items-center gap-1 text-center pt-0.5">
            <p className="text-[11px] leading-[14px] font-semibold text-text-secondary max-w-[205px]">
              {bankAccount.qrImageUrl
                ? 'Quét mã VietQR để chuyển khoản nhanh'
                : 'QR minh họa — chưa cấu hình thanh toán'}
            </p>
            <p className="text-xs leading-4 text-text-muted">
              ({bankAccount.bankShortName} / {bankAccount.napasLabel})
            </p>
          </div>
        </div>

        <dl className="flex-1 w-full min-w-0 flex flex-col">
          <div className="py-2.5 flex items-center justify-between gap-3">
            <dt className="text-xs text-text-secondary shrink-0">Ngân hàng</dt>
            <dd className="text-sm font-bold text-text-primary text-right">
              {bankAccount.bankName}
            </dd>
          </div>

          <div className="border-t border-brand-200 py-2.5 flex items-center justify-between gap-3">
            <dt className="text-xs text-text-secondary shrink-0">Chủ tài khoản</dt>
            <dd className="text-sm font-bold uppercase tracking-wide text-text-primary text-right">
              {bankAccount.accountHolder}
            </dd>
          </div>

          <div className="border-t border-brand-200 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <dt className="text-xs text-text-secondary shrink-0">Số tài khoản</dt>
            <dd className="flex items-center gap-2 ml-auto">
              <span className="text-base font-bold tracking-wider text-text-primary">
                {bankAccount.accountNumber}
              </span>
              {renderCopyButton('ACCOUNT_NUMBER', bankAccount.accountNumber, 'số tài khoản')}
            </dd>
          </div>

          <div className="border-t border-brand-200 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <dt className="text-xs text-text-secondary shrink-0">Số tiền chuyển khoản</dt>
            <dd className="flex items-center gap-2 ml-auto">
              <span className="text-lg font-bold text-text-primary">
                {formatCurrency(remainingAmount)}
              </span>
              {renderCopyButton('TRANSFER_AMOUNT', rawTransferAmount, 'số tiền chuyển khoản')}
            </dd>
          </div>

          <div className="border-t border-brand-200 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <dt className="text-xs text-text-secondary shrink-0">Nội dung chuyển khoản</dt>
            <dd className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-bold tracking-wide text-text-primary break-all text-right">
                {transferContent}
              </span>
              {renderCopyButton('TRANSFER_CONTENT', transferContent, 'nội dung chuyển khoản')}
            </dd>
          </div>
        </dl>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copyAnnouncement}
      </span>

      <div className="border-t border-brand-200 pt-2.5">
        <p className="text-xs text-text-secondary leading-relaxed">
          {INVOICE_PAYMENT_PARTIAL_NOTE}
        </p>
      </div>
    </section>
  );
};

export default InvoiceBankTransferCard;
