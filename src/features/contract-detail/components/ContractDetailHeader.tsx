import React from 'react';
import { Link } from 'react-router-dom';

import calendarCycleSvg from '@/assets/contract-detail/calendar-cycle.svg';
import chevronBackSvg from '@/assets/contract-detail/chevron-back.svg';
import chevronBreadcrumbSvg from '@/assets/contract-detail/chevron-breadcrumb.svg';
import { ROUTES } from '@/routes/paths';

import { CONTRACT_STATUS_BADGE_MAP, CONTRACT_VIEWER_ROLE_LABELS } from '../constants';
import type {
  ContractDetailHeaderProps,
  ContractStatusBadgeStyle,
  ContractStatusTone,
} from '../types';

const STATUS_BADGE_STYLES: Record<ContractStatusTone, ContractStatusBadgeStyle> = {
  success: {
    pill: 'bg-secondary-50 border-secondary-200 text-secondary-700',
    dot: 'bg-secondary-500',
  },
  warning: {
    pill: 'bg-warning-soft border-warning-border text-warning-text',
    dot: 'bg-warning',
  },
  settled: {
    pill: 'bg-settled-soft border-settled-border text-settled-text',
    dot: 'bg-settled',
  },
  expired: {
    pill: 'bg-expired-soft border-expired-border text-expired-text',
    dot: 'bg-expired',
  },
  danger: {
    pill: 'bg-danger-soft border-danger-border text-danger',
    dot: 'bg-danger',
  },
  muted: {
    pill: 'bg-surface-muted border-border-subtle text-text-secondary',
    dot: 'bg-text-muted',
  },
};

export const ContractDetailHeader: React.FC<ContractDetailHeaderProps> = ({
  contractCode,
  roomTitle,
  status,
  viewerRole,
  billingCycleLabel,
}) => {
  const badgeMeta = CONTRACT_STATUS_BADGE_MAP[status];
  const badgeStyle = STATUS_BADGE_STYLES[badgeMeta.tone];
  const roleLabel = CONTRACT_VIEWER_ROLE_LABELS[viewerRole];
  const isReadOnlyViewer = viewerRole !== 'PRIMARY_TENANT';

  return (
    <header className="w-full flex flex-col">
      <div className="border-b border-brand-200 pb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
          <Link
            to={ROUTES.HOME}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Trang chủ
          </Link>
          <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <Link
            to={ROUTES.CONTRACTS}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Hợp đồng
          </Link>
          <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span aria-current="page" className="text-text-primary font-medium">
            Chi tiết hợp đồng
          </span>
        </nav>

        <Link
          to={ROUTES.CONTRACTS}
          className="inline-flex items-center gap-1.5 text-sm sm:text-base text-brand-500 hover:text-brand-600 font-medium transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={chevronBackSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span>Danh sách hợp đồng</span>
        </Link>
      </div>

      <div className="border-b border-border-subtle pt-6 pb-7 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl sm:text-[30px] font-bold text-text-primary tracking-tight leading-9">
              Chi tiết hợp đồng
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-pill border text-sm font-medium ${badgeStyle.pill}`}
              >
                <span aria-hidden="true" className={`w-2 h-2 rounded-pill shrink-0 ${badgeStyle.dot}`} />
                <span>{badgeMeta.label}</span>
              </span>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-pill border text-xs font-semibold ${
                  isReadOnlyViewer
                    ? 'bg-surface-muted border-border-subtle text-text-secondary'
                    : 'bg-brand-50 border-brand-200 text-brand-500'
                }`}
              >
                {roleLabel}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-text-secondary">
            <span>{roomTitle} • Mã hợp đồng: </span>
            <strong className="font-semibold text-text-primary">{contractCode}</strong>
          </p>
        </div>

        <div className="bg-brand-50 border border-border-subtle rounded-sm px-4 py-2.5 inline-flex items-center gap-2 self-start shrink-0">
          <img src={calendarCycleSvg} alt="" aria-hidden="true" className="shrink-0" />
          <p className="text-sm sm:text-base text-text-secondary">
            <span>Chu kỳ tính tiền: </span>
            <strong className="font-semibold text-text-primary">{billingCycleLabel}</strong>
          </p>
        </div>
      </div>
    </header>
  );
};

export default ContractDetailHeader;
