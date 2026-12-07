import React from 'react';
import { Link } from 'react-router-dom';

import linkArrowRightSvg from '@/assets/invoice-payment/link-arrow-right.svg';
import linkDetailItemsSvg from '@/assets/invoice-payment/link-detail-items.svg';
import linkPaymentHistorySvg from '@/assets/invoice-payment/link-payment-history.svg';
import { ROUTES } from '@/routes/paths';
import { formatBillingMonthLabel, formatCurrency } from '@/utils';

import { INVOICE_PAYMENT_STATUS_META } from '../constants';
import {
  formatDueDateWithOverdue,
  formatRoomContractLabel,
} from '../utils/validation';
import type { InvoicePaymentOrderSummaryCardProps } from '../types';

export const InvoicePaymentOrderSummaryCard: React.FC<InvoicePaymentOrderSummaryCardProps> = ({
  invoice,
  payableTotal,
  onOpenPaymentHistory,
}) => {
  const statusMeta = INVOICE_PAYMENT_STATUS_META[invoice.status];
  const detailPath = ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoice.id));

  return (
    <section
      aria-labelledby="order-summary-heading"
      className="bg-surface-card border border-brand-200 rounded-md p-5 sm:p-6 flex flex-col gap-4 shadow-soft-xs"
    >
      <div className="border-b border-brand-200 pb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="order-summary-heading" className="font-heading text-base font-bold text-text-primary">
          Tóm tắt hóa đơn cần thanh toán
        </h2>
        <span
          className={`px-2.5 py-0.5 rounded-sm border text-[11px] leading-[14px] font-bold tracking-wide ${statusMeta.pillClassName}`}
        >
          {statusMeta.label}
        </span>
      </div>

      <dl className="border-b border-brand-200 pb-4 flex flex-col gap-2 text-xs">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted">Mã hóa đơn:</dt>
          <dd className="font-bold text-text-primary text-right">{invoice.invoiceCode}</dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted">Kỳ thanh toán:</dt>
          <dd className="font-semibold text-text-primary text-right">
            {formatBillingMonthLabel(invoice.billingMonth)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted">Phòng thuê:</dt>
          <dd className="font-semibold text-text-primary text-right">
            {formatRoomContractLabel(invoice.roomCode, invoice.contractCode)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted">Chủ hợp đồng:</dt>
          <dd className="font-semibold text-text-primary text-right">
            {invoice.primaryTenantName}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted">Hạn thanh toán:</dt>
          <dd
            className={`font-semibold text-right ${
              invoice.status === 'OVERDUE' ? 'text-danger' : 'text-text-primary'
            }`}
          >
            {formatDueDateWithOverdue(invoice.dueDate, invoice.status, invoice.overdueDays)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
          CHI TIẾT CÁC KHOẢN
        </h3>

        <dl className="flex flex-col gap-2 text-xs">
          {invoice.summaryItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <dt className="text-text-secondary">{item.label}</dt>
              <dd className="font-semibold text-text-primary text-right shrink-0">
                {formatCurrency(item.amount)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="h-px w-full bg-brand-200 my-1" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold text-text-primary">Tổng tiền hóa đơn:</span>
          <span className="font-bold text-text-primary">{formatCurrency(payableTotal)}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-text-muted">Đã thanh toán (Chủ trọ xác nhận):</span>
          <span className="font-semibold text-secondary-700">
            {formatCurrency(invoice.paidAmount)}
          </span>
        </div>

        <div className="border-t border-brand-200 pt-2.5 mt-1 flex items-baseline justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wide text-text-primary">
            CÒN NỢ CẦN THANH TOÁN:
          </span>
          <span className="font-heading text-2xl sm:text-[30px] sm:leading-[30px] font-bold tracking-tight text-text-primary">
            {formatCurrency(invoice.remainingAmount)}
          </span>
        </div>
      </div>

      <div className="border-t border-brand-200 pt-2.5 flex flex-col gap-2">
        <Link
          to={detailPath}
          className="py-1 flex items-center justify-between gap-2 text-xs text-brand-500 hover:text-brand-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          <span className="inline-flex items-center gap-1.5">
            <img src={linkDetailItemsSvg} alt="" aria-hidden="true" className="block shrink-0" />
            <span>Xem chi tiết các hạng mục hóa đơn</span>
          </span>
          <img src={linkArrowRightSvg} alt="" aria-hidden="true" className="block shrink-0" />
        </Link>

        <button
          type="button"
          onClick={onOpenPaymentHistory}
          className="w-full py-1 flex items-center justify-between gap-2 text-xs text-brand-500 hover:text-brand-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          <span className="inline-flex items-center gap-1.5">
            <img src={linkPaymentHistorySvg} alt="" aria-hidden="true" className="block shrink-0" />
            <span>Xem lịch sử thanh toán hóa đơn</span>
          </span>
          <img src={linkArrowRightSvg} alt="" aria-hidden="true" className="block shrink-0" />
        </button>
      </div>
    </section>
  );
};

export default InvoicePaymentOrderSummaryCard;
