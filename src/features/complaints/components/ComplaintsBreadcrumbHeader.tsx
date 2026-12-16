import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

export const ComplaintsBreadcrumbHeader: React.FC = () => {
  return (
    <header className="w-full flex flex-col gap-2">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-xs">
          <li className="inline-flex items-center gap-1">
            <Link
              to={ROUTES.HOME}
              className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true" className="text-text-disabled">
              /
            </span>
          </li>
          <li className="inline-flex items-center gap-1">
            <Link
              to={ROUTES.INCIDENTS}
              className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Sự cố
            </Link>
            <span aria-hidden="true" className="text-text-disabled">
              /
            </span>
          </li>
          <li>
            <span aria-current="page" className="font-medium text-text-primary">
              Danh sách khiếu nại
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Danh sách khiếu nại
          </h1>
          <p className="text-sm text-text-secondary">
            Theo dõi các khiếu nại bạn đã gửi đến RentMate.
          </p>
        </div>

        <Link
          to={ROUTES.INCIDENTS}
          className="px-4 py-2.5 rounded-sm border border-border-subtle bg-surface-card hover:bg-brand-50 hover:border-brand-200 text-xs sm:text-sm font-semibold text-text-primary hover:text-brand-600 inline-flex items-center justify-center gap-2 shadow-soft-xs transition-colors w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Xem sự cố</span>
        </Link>
      </div>
    </header>
  );
};

export default ComplaintsBreadcrumbHeader;
