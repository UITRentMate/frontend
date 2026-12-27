import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import type { InvoiceGeneralInfoCardProps } from '../types';

export const InvoiceGeneralInfoCard: React.FC<InvoiceGeneralInfoCardProps> = ({ invoice }) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(
    ':id',
    encodeURIComponent(invoice.contractId)
  );

  const overdueWarningText =
    invoice.status === 'OVERDUE' && invoice.overdueDays > 0
      ? invoice.overdueReferenceDate
        ? `Đã quá hạn ${invoice.overdueDays} ngày tính đến ${invoice.overdueReferenceDate}`
        : `Đã quá hạn ${invoice.overdueDays} ngày`
      : null;

  return (
    <section
      aria-label="Thông tin chung hóa đơn và phòng thuê"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs"
    >
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="flex flex-col gap-1 min-w-0">
          <dt className="text-xs sm:text-sm text-text-muted">Phòng thuê:</dt>
          <dd className="text-sm font-semibold text-text-primary leading-snug">
            {invoice.roomTitle}
          </dd>
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <dt className="text-xs sm:text-sm text-text-muted">Hợp đồng đối chiếu:</dt>
          <dd className="flex flex-col gap-0.5">
            <Link
              to={contractDetailPath}
              className="w-fit text-sm font-semibold text-brand-500 hover:text-brand-600 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
            >
              {invoice.contractCode}
            </Link>
            <span className="text-xs font-medium text-text-secondary">
              ({invoice.primaryTenantName})
            </span>
          </dd>
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <dt className="text-xs sm:text-sm text-text-muted">Ngày phát hành:</dt>
          <dd className="text-sm font-medium text-text-primary">{invoice.issuedDate}</dd>
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <dt className="text-xs sm:text-sm text-text-muted">Hạn thanh toán:</dt>
          <dd className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-text-primary">{invoice.dueDate}</span>
            {overdueWarningText && (
              <span className="text-[11px] font-medium text-danger leading-tight">
                {overdueWarningText}
              </span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
};

export default InvoiceGeneralInfoCard;
