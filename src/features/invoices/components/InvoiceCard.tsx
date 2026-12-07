import React from 'react';

import roomDoorSvg from '@/assets/invoices/room-door.svg';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';

import {
  INVOICE_STATUS_VISUAL_META,
  INVOICE_TYPE_BADGE_LABELS,
  INVOICE_VIEWER_ROLE_META,
} from '../constants';
import {
  calculatePayableTotal,
  canPayInvoice,
  formatBillingMonthLabel,
  formatInvoiceTimelineText,
  getInvoicePayActionLabel,
} from '../utils/validation';
import type { InvoiceCardProps } from '../types';

export const InvoiceCard: React.FC<InvoiceCardProps> = ({
  invoice,
  onViewDetail,
  onPayInvoice,
}) => {
  const statusMeta = INVOICE_STATUS_VISUAL_META[invoice.status];
  const typeBadge = INVOICE_TYPE_BADGE_LABELS[invoice.invoiceType];
  const roleMeta = INVOICE_VIEWER_ROLE_META[invoice.viewerRole];
  const payableTotal = calculatePayableTotal(invoice.totalAmount, invoice.lateFee);
  const canPay = canPayInvoice(invoice);
  const timelineText = formatInvoiceTimelineText(invoice);

  const timelineColorClass =
    invoice.status === 'OVERDUE'
      ? 'text-danger font-semibold'
      : invoice.status === 'PAID'
        ? 'text-secondary-700 font-medium'
        : 'text-text-secondary font-medium';

  return (
    <article
      className={`bg-surface-card border border-border-subtle ${statusMeta.leftBorderClass} rounded-lg pl-6 pr-5 py-5 shadow-soft-xs flex flex-col xl:flex-row xl:items-center justify-between gap-6 transition-shadow hover:shadow-soft-sm`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="text-sm sm:text-base font-heading font-bold tracking-tight text-text-primary">
            Mã hóa đơn: <span>{invoice.invoiceCode}</span>
          </h2>
          <span aria-hidden="true" className="hidden sm:inline text-text-disabled">
            •
          </span>
          <span className="text-xs sm:text-sm font-semibold text-text-secondary">
            Kỳ: {formatBillingMonthLabel(invoice.billingMonth)}
          </span>
          {typeBadge && (
            <span className="px-2 py-0.5 rounded-xs text-[11px] font-semibold bg-brand-50 border border-brand-100 text-brand-600">
              {typeBadge}
            </span>
          )}
          {invoice.viewerRole === 'CO_RESIDENT' && (
            <span
              className={`px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleMeta.badgeClassName}`}
            >
              {roleMeta.label}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-text-secondary">
          <img src={roomDoorSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <span>
            {invoice.roomTitle} • HĐ: {invoice.contractCode}
          </span>
        </div>

        <div className={`pt-0.5 flex items-center gap-1.5 text-xs leading-snug ${timelineColorClass}`}>
          <img
            src={statusMeta.timelineIconSrc}
            alt=""
            aria-hidden="true"
            className="block shrink-0"
          />
          <span>{timelineText}</span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 sm:gap-6 pt-3 xl:pt-0 border-t xl:border-t-0 border-border-subtle xl:w-[380px] shrink-0">
        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs font-medium text-text-muted">Tổng tiền</dt>
          <dd className="text-sm sm:text-base font-heading font-bold text-text-primary">
            {formatCurrency(payableTotal)}
          </dd>
        </div>

        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs font-medium text-text-muted">Đã thanh toán</dt>
          <dd className="text-sm sm:text-base font-heading font-semibold text-text-secondary">
            {formatCurrency(invoice.paidAmount)}
          </dd>
        </div>

        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs font-medium text-text-muted">Còn nợ</dt>
          <dd className={`text-sm sm:text-base font-heading ${statusMeta.remainingAmountClass}`}>
            {formatCurrency(invoice.remainingAmount)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap xl:flex-col items-center xl:items-end justify-between gap-3 pt-3 xl:pt-0 border-t xl:border-t-0 border-border-subtle xl:w-[240px] shrink-0">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
        >
          <img src={statusMeta.badgeIconSrc} alt="" aria-hidden="true" className="block shrink-0" />
          <span>{statusMeta.label}</span>
        </span>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {canPay ? (
            <>
              <Button
                type="button"
                variant="primary"
                size="sm"
                aria-label={`${getInvoicePayActionLabel(invoice.status)} hóa đơn ${invoice.invoiceCode}`}
                onClick={() => onPayInvoice(invoice)}
                className="h-9 px-4 cursor-pointer"
              >
                {getInvoicePayActionLabel(invoice.status)}
              </Button>

              <button
                type="button"
                aria-label={`Xem chi tiết hóa đơn ${invoice.invoiceCode}`}
                onClick={() => onViewDetail(invoice)}
                className="px-1.5 py-1.5 rounded-xs text-xs sm:text-sm font-medium text-text-secondary hover:text-brand-500 inline-flex items-center cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Xem chi tiết →
              </button>
            </>
          ) : (
            <button
              type="button"
              aria-label={`Xem chi tiết hóa đơn ${invoice.invoiceCode}`}
              onClick={() => onViewDetail(invoice)}
              className="h-9 px-3.5 rounded-sm border border-border-subtle bg-surface-card hover:bg-canvas text-xs sm:text-sm font-medium text-text-secondary inline-flex items-center cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Xem chi tiết →
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default InvoiceCard;
