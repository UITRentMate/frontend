import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/invoice-detail/arrow-back.svg';
import { ROUTES } from '@/routes/paths';
import { formatBillingMonthLabel } from '@/utils';

import {
  INVOICE_DETAIL_ROLE_BADGES,
  INVOICE_DETAIL_STATUS_META,
  INVOICE_DETAIL_TYPE_LABELS,
} from '../constants';
import type { InvoiceDetailBreadcrumbHeaderProps } from '../types';

export const InvoiceDetailBreadcrumbHeader: React.FC<InvoiceDetailBreadcrumbHeaderProps> = ({
  invoice,
}) => {
  const statusMeta = INVOICE_DETAIL_STATUS_META[invoice.status];
  const typeBadge = INVOICE_DETAIL_TYPE_LABELS[invoice.invoiceType];
  const roleBadge = INVOICE_DETAIL_ROLE_BADGES[invoice.viewerRole];

  return (
    <header className="w-full flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-text-muted">
            <li>
              <Link
                to={ROUTES.HOME}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                to={ROUTES.INVOICES}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Hóa đơn
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-text-primary">
              Chi tiết hóa đơn
            </li>
          </ol>
        </nav>

        <Link
          to={ROUTES.INVOICES}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-text-secondary hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          <img src={arrowBackSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <span>Danh sách hóa đơn</span>
        </Link>
      </div>

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-[28px] sm:leading-[35px] font-heading font-bold tracking-tight text-text-primary">
            Chi tiết hóa đơn
          </h1>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-text-secondary">
            <span>
              Mã hóa đơn:{' '}
              <strong className="font-semibold text-text-primary">{invoice.invoiceCode}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-text-disabled">
              •
            </span>
            <span>
              Kỳ thanh toán:{' '}
              <strong className="font-medium text-text-primary">
                {formatBillingMonthLabel(invoice.billingMonth)}
              </strong>
            </span>
            {typeBadge && (
              <span className="px-2 py-0.5 rounded-xs text-[11px] font-semibold bg-brand-50 border border-brand-100 text-brand-600">
                {typeBadge}
              </span>
            )}
            {roleBadge && (
              <span className={`px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleBadge.className}`}>
                {roleBadge.label}
              </span>
            )}
          </div>
        </div>

        <div className="self-start sm:self-center">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-pill shrink-0 ${statusMeta.dotClassName}`}
            />
            <span>{statusMeta.label}</span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default InvoiceDetailBreadcrumbHeader;
