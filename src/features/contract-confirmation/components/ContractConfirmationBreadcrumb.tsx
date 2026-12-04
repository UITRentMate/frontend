import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/contract-confirmation/arrow-back.svg';
import chevronBreadcrumbSvg from '@/assets/contract-confirmation/chevron-breadcrumb.svg';
import { ROUTES } from '@/routes/paths';

import type { ContractConfirmationBreadcrumbProps } from '../types';

export const ContractConfirmationBreadcrumb: React.FC<ContractConfirmationBreadcrumbProps> = ({
  contractId,
}) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', contractId);

  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <Link
          to={ROUTES.HOME}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Trang chủ
        </Link>
        <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
        <Link
          to={ROUTES.CONTRACTS}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Hợp đồng
        </Link>
        <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
        <Link
          to={contractDetailPath}
          className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Chi tiết hợp đồng
        </Link>
        <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
        <span aria-current="page" className="font-semibold text-text-primary">
          Kiểm tra thông tin
        </span>
      </nav>

      <Link
        to={contractDetailPath}
        className="inline-flex items-center gap-1.5 text-sm sm:text-base text-brand-500 hover:text-brand-600 font-medium transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <img src={arrowBackSvg} alt="" aria-hidden="true" className="shrink-0" />
        <span>Quay lại chi tiết hợp đồng</span>
      </Link>
    </div>
  );
};

export default ContractConfirmationBreadcrumb;
