import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackBreadcrumbSvg from '@/assets/contract-termination/arrow-back-breadcrumb.svg';
import chevronBreadcrumbSvg from '@/assets/contract-termination/chevron-breadcrumb.svg';
import titleCalendarXSvg from '@/assets/contract-termination/title-calendar-x.svg';
import { ROUTES } from '@/routes/paths';

import type { ContractTerminationBreadcrumbHeaderProps } from '../types';

export const ContractTerminationBreadcrumbHeader: React.FC<
  ContractTerminationBreadcrumbHeaderProps
> = ({ contractId, contractCode }) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(contractId));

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
          <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <Link
            to={ROUTES.CONTRACTS}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Hợp đồng
          </Link>
          <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <Link
            to={contractDetailPath}
            className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {contractCode ? `Chi tiết hợp đồng ${contractCode}` : 'Chi tiết hợp đồng'}
          </Link>
          <img src={chevronBreadcrumbSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span aria-current="page" className="font-semibold text-text-primary">
            Yêu cầu trả phòng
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
        <div className="flex items-center gap-2.5">
          <img src={titleCalendarXSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h1 className="font-heading text-2xl sm:text-[30px] font-bold text-text-primary tracking-tight leading-9">
            Yêu cầu trả phòng / thanh lý hợp đồng
          </h1>
        </div>
        <p className="text-sm text-text-secondary">
          Gửi yêu cầu trả phòng để chủ trọ xem xét và xử lý.
        </p>
      </div>
    </header>
  );
};

export default ContractTerminationBreadcrumbHeader;
