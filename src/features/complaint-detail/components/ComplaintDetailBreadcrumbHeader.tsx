import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import { COMPLAINT_DETAIL_STATUS_META } from '../constants';
import type {
  ComplaintBreadcrumbNavProps,
  ComplaintDetailBreadcrumbHeaderProps,
} from '../types';

const ComplaintBreadcrumbNav: React.FC<ComplaintBreadcrumbNavProps> = ({ complaintCode }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-1.5 text-xs">
      <li className="inline-flex items-center gap-1.5">
        <Link
          to={ROUTES.PROFILE}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Tài khoản
        </Link>
        <span aria-hidden="true" className="text-text-disabled">
          /
        </span>
      </li>
      <li className="inline-flex items-center gap-1.5">
        <Link
          to={ROUTES.INCIDENTS}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Sự cố &amp; Khiếu nại
        </Link>
        <span aria-hidden="true" className="text-text-disabled">
          /
        </span>
      </li>
      <li className="inline-flex items-center gap-1.5">
        <Link
          to={ROUTES.COMPLAINTS}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Danh sách khiếu nại
        </Link>
        <span aria-hidden="true" className="text-text-disabled">
          /
        </span>
      </li>
      <li>
        <span aria-current="page" className="font-semibold text-text-primary">
          {complaintCode}
        </span>
      </li>
    </ol>
  </nav>
);

/**
 * Header block with breadcrumb trail, complaint code/status pills, and return-to-list action.
 */
export const ComplaintDetailBreadcrumbHeader: React.FC<
  ComplaintDetailBreadcrumbHeaderProps
> = ({ complaintCode, status, onBackToList }) => {
  const statusMeta = Object.hasOwn(COMPLAINT_DETAIL_STATUS_META, status)
    ? COMPLAINT_DETAIL_STATUS_META[status]
    : COMPLAINT_DETAIL_STATUS_META.PENDING_RECEPTION;

  return (
    <header className="w-full flex flex-col gap-2.5">
      <ComplaintBreadcrumbNav complaintCode={complaintCode} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-heading text-2xl sm:text-[28px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Chi tiết khiếu nại
          </h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-xs bg-brand-50 border border-brand-100 text-brand-600 text-xs font-bold">
            {complaintCode}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-pill ${statusMeta.dotClassName}`}
            />
            <span>{statusMeta.label}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 w-fit cursor-pointer rounded-xs py-1 px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Quay lại danh sách khiếu nại</span>
        </button>
      </div>
    </header>
  );
};

export default ComplaintDetailBreadcrumbHeader;
