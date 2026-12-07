import React from 'react';

import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  Building2Icon,
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
} from '@/components/ui/icons';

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
import type { InvoiceCardProps, InvoiceStatus } from '../types';

function renderStatusIcon(status: InvoiceStatus, className = 'w-3.5 h-3.5 shrink-0') {
  if (status === 'OVERDUE') return <AlertCircleIcon className={className} />;
  if (status === 'PARTIALLY_PAID') return <ClockIcon className={className} />;
  if (status === 'ISSUED') return <CalendarIcon className={className} />;
  return <CheckCircle2Icon className={className} />;
}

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
      ? 'text-danger font-medium'
      : invoice.status === 'PAID'
        ? 'text-secondary-700 font-medium'
        : 'text-text-secondary';

  return (
    <article
      className={`bg-surface-card border border-border-subtle ${statusMeta.leftBorderClass} rounded-lg p-5 shadow-soft-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5 transition-shadow hover:shadow-soft-sm`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-sm sm:text-base font-heading font-bold text-text-primary">
            Mã hóa đơn: <span>{invoice.invoiceCode}</span>
          </h2>
          <span aria-hidden="true" className="hidden sm:inline text-text-disabled">
            •
          </span>
          <span className="text-xs sm:text-sm font-medium text-text-secondary">
            Kỳ: {formatBillingMonthLabel(invoice.billingMonth)}
          </span>
          {typeBadge && (
            <span className="px-2 py-0.5 rounded-xs text-[11px] font-semibold bg-brand-50 border border-brand-100 text-brand-600">
              {typeBadge}
            </span>
          )}
          {invoice.viewerRole === 'CO_RESIDENT' && (
            <span className={`px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleMeta.badgeClassName}`}>
              {roleMeta.label}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-text-secondary">
          <span aria-hidden="true" className="text-text-muted inline-flex">
            <Building2Icon className="w-3.5 h-3.5 shrink-0" />
          </span>
          <span>
            {invoice.roomTitle} • HĐ:{' '}
            <strong className="font-semibold text-text-primary">{invoice.contractCode}</strong>
          </span>
        </div>

        <div className={`flex items-start gap-1.5 text-xs leading-snug ${timelineColorClass}`}>
          <span aria-hidden="true" className="mt-0.5 inline-flex">
            {renderStatusIcon(invoice.status)}
          </span>
          <span>{timelineText}</span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 sm:gap-6 pt-3 xl:pt-0 border-t xl:border-t-0 xl:border-l border-border-subtle xl:pl-6 xl:min-w-[360px] shrink-0">
        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs text-text-muted">Tổng tiền</dt>
          <dd className="text-sm sm:text-base font-heading font-semibold text-text-primary">
            {formatCurrency(payableTotal)}
          </dd>
        </div>

        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs text-text-muted">Đã thanh toán</dt>
          <dd className="text-sm sm:text-base font-heading font-medium text-text-secondary">
            {formatCurrency(invoice.paidAmount)}
          </dd>
        </div>

        <div className="flex flex-col sm:items-end gap-0.5">
          <dt className="text-xs text-text-muted">Còn nợ</dt>
          <dd className={`text-sm sm:text-base font-heading ${statusMeta.remainingAmountClass}`}>
            {formatCurrency(invoice.remainingAmount)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap xl:flex-col items-center xl:items-end justify-between gap-3 pt-3 xl:pt-0 border-t xl:border-t-0 border-border-subtle xl:min-w-[235px] shrink-0">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
        >
          <span aria-hidden="true" className="inline-flex">
            {renderStatusIcon(invoice.status, 'w-3 h-3 shrink-0')}
          </span>
          <span>{statusMeta.label}</span>
        </span>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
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
                className="px-2 py-1.5 rounded-xs text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 inline-flex items-center gap-1 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <span>Xem chi tiết</span>
                <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
              </button>
            </>
          ) : (
            <button
              type="button"
              aria-label={`Xem chi tiết hóa đơn ${invoice.invoiceCode}`}
              onClick={() => onViewDetail(invoice)}
              className="h-9 px-3.5 rounded-sm border border-border-subtle bg-surface-card hover:bg-canvas text-xs sm:text-sm font-semibold text-text-secondary inline-flex items-center gap-1.5 shadow-soft-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>Xem chi tiết</span>
              <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default InvoiceCard;
