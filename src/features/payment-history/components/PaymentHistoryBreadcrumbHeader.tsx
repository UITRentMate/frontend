import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/payment-history/arrow-back.svg';
import { ROUTES } from '@/routes/paths';

export const PaymentHistoryBreadcrumbHeader: React.FC = () => {
  return (
    <header className="w-full flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <li>
              <Link
                to={ROUTES.HOME}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">&gt;</li>
            <li>
              <Link
                to={ROUTES.INVOICES}
                className="hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
              >
                Hóa đơn
              </Link>
            </li>
            <li aria-hidden="true">&gt;</li>
            <li aria-current="page" className="font-medium text-text-primary">
              Lịch sử thanh toán
            </li>
          </ol>
        </nav>

        <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-[38px] font-bold tracking-tight text-text-primary">
          Lịch sử thanh toán
        </h1>

        <p className="text-xs sm:text-sm text-text-secondary">
          Theo dõi các khoản thanh toán và kết quả xác nhận từ chủ trọ.
        </p>
      </div>

      <Link
        to={ROUTES.INVOICES}
        className="self-start sm:self-end inline-flex items-center gap-2 px-2 py-1.5 rounded-xs text-xs font-semibold text-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <img src={arrowBackSvg} alt="" aria-hidden="true" className="block shrink-0" />
        <span>Quay lại danh sách hóa đơn</span>
      </Link>
    </header>
  );
};

export default PaymentHistoryBreadcrumbHeader;
