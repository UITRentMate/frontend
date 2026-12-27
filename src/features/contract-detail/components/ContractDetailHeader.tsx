import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import { CONTRACT_STATUS_BADGE_MAP, CONTRACT_VIEWER_ROLE_LABELS } from '../constants';
import type { ContractDetailHeaderProps, ContractStatusTone } from '../types';

const STATUS_DOT_STYLES: Record<ContractStatusTone, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  settled: 'bg-slate-400',
  expired: 'bg-slate-400',
  danger: 'bg-rose-500',
  muted: 'bg-slate-400',
};

export const ContractDetailHeader: React.FC<ContractDetailHeaderProps> = ({
  contractCode,
  roomTitle,
  status,
  viewerRole,
  billingCycleLabel,
}) => {
  const badgeMeta = CONTRACT_STATUS_BADGE_MAP[status];
  const dotStyle = STATUS_DOT_STYLES[badgeMeta.tone];
  const roleLabel = CONTRACT_VIEWER_ROLE_LABELS[viewerRole];

  return (
    <header className="w-full flex flex-col gap-4 border-b border-zinc-200 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
          <Link to={ROUTES.HOME} className="text-muted hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="size-3.5 text-soft" aria-hidden="true" />
          <Link to={ROUTES.CONTRACTS} className="text-muted hover:text-brand">
            Hợp đồng
          </Link>
          <ChevronRight className="size-3.5 text-soft" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-ink">
            {contractCode}
          </span>
        </nav>

        <Link
          to={ROUTES.CONTRACTS}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand hover:underline"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Danh sách hợp đồng
        </Link>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-ink">
          Chi tiết hợp đồng
        </h1>
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <span aria-hidden="true" className={`size-2 rounded-full ${dotStyle}`} />
            {badgeMeta.label}
          </span>
          <span aria-hidden="true">·</span>
          <span>{roomTitle}</span>
          <span aria-hidden="true">·</span>
          <span>{roleLabel}</span>
          <span aria-hidden="true">·</span>
          <span>Tính tiền: {billingCycleLabel}</span>
        </p>
      </div>
    </header>
  );
};

export default ContractDetailHeader;
