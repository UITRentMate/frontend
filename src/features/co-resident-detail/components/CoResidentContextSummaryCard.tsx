import React from 'react';
import { Link } from 'react-router-dom';

import contextRoomSvg from '@/assets/co-resident-detail/context-room.svg';
import { ROUTES } from '@/routes/paths';

import type { CoResidentContextSummaryCardProps } from '../types';

export const CoResidentContextSummaryCard: React.FC<CoResidentContextSummaryCardProps> = ({
  contractId,
  contractCode,
  primaryTenantName,
  room,
}) => {
  const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', encodeURIComponent(room.id));
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(
    ':id',
    encodeURIComponent(contractId)
  );

  return (
    <section
      aria-labelledby="co-resident-context-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="pb-2.5 border-b border-border-subtle flex items-center gap-2">
        <img src={contextRoomSvg} alt="" aria-hidden="true" className="shrink-0" />
        <h2
          id="co-resident-context-heading"
          className="font-heading text-base font-semibold text-text-primary"
        >
          Thông tin phòng &amp; hợp đồng đối chiếu
        </h2>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-text-secondary">Phòng thuê</dt>
          <dd>
            <Link
              to={roomDetailPath}
              className="font-heading text-base font-semibold text-text-primary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {room.title}
            </Link>
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-text-secondary">Mã hợp đồng</dt>
          <dd>
            <Link
              to={contractDetailPath}
              className="font-heading text-base font-semibold text-text-primary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {contractCode}
            </Link>
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-text-secondary">Chủ hợp đồng</dt>
          <dd className="font-heading text-base font-semibold text-text-primary">
            {primaryTenantName}
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-text-secondary">Địa chỉ</dt>
          <dd className="font-heading text-base font-medium text-text-primary">{room.address}</dd>
        </div>
      </dl>
    </section>
  );
};

export default CoResidentContextSummaryCard;
