import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackBreadcrumbSvg from '@/assets/contract-renewal/arrow-back-breadcrumb.svg';
import { ROUTES } from '@/routes/paths';

import type { ContractRenewalBreadcrumbHeaderProps } from '../types';

export const ContractRenewalBreadcrumbHeader: React.FC<ContractRenewalBreadcrumbHeaderProps> = ({
  contractId,
  contractCode,
}) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', contractId);

  return (
    <header className="w-full flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
          <Link
            to={ROUTES.HOME}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Trang chủ
          </Link>
          <span aria-hidden="true" className="text-text-muted">
            /
          </span>
          <Link
            to={ROUTES.CONTRACTS}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Hợp đồng
          </Link>
          <span aria-hidden="true" className="text-text-muted">
            /
          </span>
          <Link
            to={contractDetailPath}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Chi tiết hợp đồng {contractCode}
          </Link>
          <span aria-hidden="true" className="text-text-muted">
            /
          </span>
          <span aria-current="page" className="font-semibold text-text-primary">
            Yêu cầu gia hạn
          </span>
        </nav>

        <Link
          to={contractDetailPath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={arrowBackBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span>Quay lại chi tiết hợp đồng</span>
        </Link>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl sm:text-[30px] font-bold text-text-primary tracking-tight leading-9">
          Yêu cầu gia hạn hợp đồng
        </h1>
        <p className="text-sm text-text-secondary">Gửi đề nghị gia hạn để chủ trọ xem xét.</p>
      </div>
    </header>
  );
};

export default ContractRenewalBreadcrumbHeader;
