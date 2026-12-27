import React from 'react';
import { Link } from 'react-router-dom';

import arrowBackSvg from '@/assets/co-residents/arrow-back.svg';
import headerUsersSvg from '@/assets/co-residents/header-users.svg';
import { ROUTES } from '@/routes/paths';

import type { CoResidentsBreadcrumbHeaderProps } from '../types';

export const CoResidentsBreadcrumbHeader: React.FC<CoResidentsBreadcrumbHeaderProps> = ({
  contractId,
}) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(
    ':id',
    encodeURIComponent(contractId)
  );

  return (
    <header className="w-full flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            <li className="inline-flex items-center gap-2">
              <Link
                to={ROUTES.HOME}
                className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Trang chủ
              </Link>
              <span aria-hidden="true" className="text-border-subtle">
                /
              </span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Link
                to={ROUTES.CONTRACTS}
                className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Hợp đồng
              </Link>
              <span aria-hidden="true" className="text-border-subtle">
                /
              </span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Link
                to={contractDetailPath}
                className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Chi tiết hợp đồng
              </Link>
              <span aria-hidden="true" className="text-border-subtle">
                /
              </span>
            </li>
            <li>
              <span aria-current="page" className="font-semibold text-text-primary">
                Người ở cùng
              </span>
            </li>
          </ol>
        </nav>

        <Link
          to={contractDetailPath}
          className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={arrowBackSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span>Chi tiết hợp đồng</span>
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-50 border border-brand-100 shadow-soft-xs flex items-center justify-center shrink-0">
            <img src={headerUsersSvg} alt="" aria-hidden="true" className="shrink-0" />
          </div>
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Danh sách người ở cùng
          </h1>
        </div>
        <p className="text-sm sm:text-base text-text-secondary leading-6">
          Danh sách người được ghi nhận đang ở cùng phòng thuê.
        </p>
      </div>
    </header>
  );
};

export default CoResidentsBreadcrumbHeader;
