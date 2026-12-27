import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import { ChevronRightIcon } from '@/components/ui/icons';

import type { DepositPaymentBreadcrumbProps } from '../types';

export const DepositPaymentBreadcrumb: React.FC<
  DepositPaymentBreadcrumbProps & { contractId?: string }
> = ({
  roomId,
  buildingName,
  roomTitle,
  contractId,
}) => {
  const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', roomId);
  const bookingConfirmationPath = `${ROUTES.ROOM_BOOKING_CONFIRMATION.replace(':id', roomId)}${
    contractId ? `?contractId=${encodeURIComponent(contractId)}` : ''
  }`;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs sm:text-sm">
      <Link
        to={ROUTES.HOME}
        className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        Trang chủ
      </Link>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <ChevronRightIcon className="w-3.5 h-3.5 text-text-muted" />
      </span>
      <Link
        to={ROUTES.ROOMS}
        className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        Tìm phòng
      </Link>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <ChevronRightIcon className="w-3.5 h-3.5 text-text-muted" />
      </span>
      <Link
        to={roomDetailPath}
        className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        {buildingName}
      </Link>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <ChevronRightIcon className="w-3.5 h-3.5 text-text-muted" />
      </span>
      <Link
        to={roomDetailPath}
        className="text-text-muted hover:text-brand-500 transition-colors truncate max-w-[200px] sm:max-w-[260px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        {roomTitle}
      </Link>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <ChevronRightIcon className="w-3.5 h-3.5 text-text-muted" />
      </span>
      <Link
        to={bookingConfirmationPath}
        className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
      >
        Xác nhận đặt phòng
      </Link>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <ChevronRightIcon className="w-3.5 h-3.5 text-text-muted" />
      </span>
      <span aria-current="page" className="font-semibold text-text-primary">
        Thanh toán tiền cọc
      </span>
    </nav>
  );
};

export default DepositPaymentBreadcrumb;
