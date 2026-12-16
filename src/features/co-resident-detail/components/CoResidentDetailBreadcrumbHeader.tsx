import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/co-resident-detail/arrow-back.svg';
import headerPersonSvg from '@/assets/co-resident-detail/header-person.svg';
import { ROUTES } from '@/routes/paths';

import type { CoResidentDetailBreadcrumbHeaderProps } from '../types';

export const CoResidentDetailBreadcrumbHeader: React.FC<CoResidentDetailBreadcrumbHeaderProps> = ({
  contractId,
}) => {
  const encodedContractId = encodeURIComponent(contractId);
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodedContractId);
  const coResidentsListPath = ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(':id', encodedContractId);

  return (
    <header className="w-full flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
            <li className="inline-flex items-center gap-1.5">
              <Link
                to={ROUTES.CONTRACTS}
                className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Hợp đồng
              </Link>
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Link
                to={contractDetailPath}
                className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Chi tiết hợp đồng
              </Link>
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Link
                to={coResidentsListPath}
                className="text-text-secondary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Người ở cùng
              </Link>
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            </li>
            <li>
              <span aria-current="page" className="font-semibold text-text-primary">
                Chi tiết
              </span>
            </li>
          </ol>
        </nav>

        <Link
          to={coResidentsListPath}
          className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-brand-500 hover:text-brand-600 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={arrowBackSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span>Danh sách người ở cùng</span>
        </Link>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-brand-50 flex items-center justify-center shrink-0">
            <img src={headerPersonSvg} alt="" aria-hidden="true" className="shrink-0" />
          </div>
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-[38px] font-bold text-text-primary tracking-tight">
            Chi tiết người ở cùng
          </h1>
        </div>
        <p className="pl-0 sm:pl-10 text-sm text-text-secondary leading-5">
          Thông tin cơ bản của người ở cùng được ghi nhận trong hợp đồng thuê phòng.
        </p>
      </div>
    </header>
  );
};

export default CoResidentDetailBreadcrumbHeader;
