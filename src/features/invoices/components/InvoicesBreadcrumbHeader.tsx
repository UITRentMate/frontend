import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import { ArrowRightIcon } from '@/components/ui/icons';

import type { InvoicesBreadcrumbHeaderProps } from '../types';

export const InvoicesBreadcrumbHeader: React.FC<InvoicesBreadcrumbHeaderProps> = ({
  onOpenPaymentHistory,
}) => {
  return (
    <header className="w-full flex flex-col gap-3">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs">
          <li className="inline-flex items-center gap-1.5">
            <Link
              to={ROUTES.HOME}
              className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true" className="text-text-muted">
              /
            </span>
          </li>
          <li>
            <span aria-current="page" className="font-semibold text-text-primary">
              Hóa đơn
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Hóa đơn của tôi
          </h1>
          <p className="text-sm text-text-secondary">
            Theo dõi các khoản cần thanh toán và lịch sử hóa đơn thuê phòng.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPaymentHistory}
          className="h-10 px-4 rounded-sm border border-border-subtle bg-surface-card hover:bg-brand-50 hover:border-brand-200 text-xs sm:text-sm font-semibold text-brand-500 inline-flex items-center justify-center gap-1.5 shadow-soft-xs transition-colors cursor-pointer w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Xem lịch sử thanh toán</span>
          <ArrowRightIcon className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </header>
  );
};

export default InvoicesBreadcrumbHeader;
