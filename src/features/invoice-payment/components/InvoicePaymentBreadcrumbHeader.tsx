import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/invoice-payment/arrow-back.svg';
import breadcrumbChevronSvg from '@/assets/invoice-payment/breadcrumb-chevron.svg';
import { ROUTES } from '@/routes/paths';

import type { InvoicePaymentBreadcrumbHeaderProps } from '../types';

export const InvoicePaymentBreadcrumbHeader: React.FC<InvoicePaymentBreadcrumbHeaderProps> = ({
  invoiceId,
}) => {
  const detailPath = ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoiceId));

  return (
    <header className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-col gap-1">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
            <li>
              <Link
                to={ROUTES.HOME}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">
              <img src={breadcrumbChevronSvg} alt="" className="block shrink-0" />
            </li>
            <li>
              <Link
                to={ROUTES.INVOICES}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Hóa đơn
              </Link>
            </li>
            <li aria-hidden="true">
              <img src={breadcrumbChevronSvg} alt="" className="block shrink-0" />
            </li>
            <li>
              <Link
                to={detailPath}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Chi tiết hóa đơn
              </Link>
            </li>
            <li aria-hidden="true">
              <img src={breadcrumbChevronSvg} alt="" className="block shrink-0" />
            </li>
            <li aria-current="page" className="font-semibold text-text-primary">
              Thanh toán
            </li>
          </ol>
        </nav>

        <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-[38px] font-bold tracking-tight text-text-primary">
          Thanh toán hóa đơn
        </h1>
      </div>

      <Link
        to={detailPath}
        className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        <img src={arrowBackSvg} alt="" aria-hidden="true" className="block shrink-0" />
        <span>Quay lại chi tiết hóa đơn</span>
      </Link>
    </header>
  );
};

export default InvoicePaymentBreadcrumbHeader;
