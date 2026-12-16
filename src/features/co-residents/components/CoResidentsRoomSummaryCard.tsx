import React from 'react';
import { Link } from 'react-router-dom';

import occupancyUsersSvg from '@/assets/co-residents/occupancy-users.svg';
import { ROUTES } from '@/routes/paths';

import {
  formatOccupancyBreakdownLabel,
  formatOccupancyLimitLabel,
} from '../utils/validation';
import type { CoResidentsRoomSummaryCardProps } from '../types';

export const CoResidentsRoomSummaryCard: React.FC<CoResidentsRoomSummaryCardProps> = ({
  contractId,
  contractCode,
  primaryTenantName,
  room,
  coResidentCount,
}) => {
  const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', encodeURIComponent(room.id));
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(
    ':id',
    encodeURIComponent(contractId)
  );

  return (
    <section
      aria-label="Thông tin phòng thuê tóm tắt"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col"
    >
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pb-5 border-b border-border-subtle">
        <div className="flex flex-col gap-0.5">
          <dt className="font-heading text-xs font-bold uppercase tracking-wider text-text-muted">
            PHÒNG THUÊ
          </dt>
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
          <dt className="font-heading text-xs font-bold uppercase tracking-wider text-text-muted">
            MÃ HỢP ĐỒNG
          </dt>
          <dd>
            <Link
              to={contractDetailPath}
              className="font-heading text-base font-semibold text-brand-500 hover:text-brand-600 hover:underline transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {contractCode}
            </Link>
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="font-heading text-xs font-bold uppercase tracking-wider text-text-muted">
            CHỦ HỢP ĐỒNG
          </dt>
          <dd className="font-heading text-base font-medium text-text-primary">
            {primaryTenantName}
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="font-heading text-xs font-bold uppercase tracking-wider text-text-muted">
            ĐỊA CHỈ
          </dt>
          <dd className="font-heading text-base font-medium text-text-secondary">
            {room.address}
          </dd>
        </div>
      </dl>

      <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <img src={occupancyUsersSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span className="font-heading text-xs font-semibold text-text-secondary">
            Tổng số người cư trú:
          </span>
          <span className="bg-brand-50 border border-brand-100 rounded-xs px-2.5 py-0.5 font-heading text-xs font-bold text-brand-500">
            {formatOccupancyLimitLabel(room.currentOccupants, room.maxOccupants, coResidentCount)}
          </span>
        </div>

        <span className="font-heading text-xs font-medium text-text-muted">
          {formatOccupancyBreakdownLabel(coResidentCount)}
        </span>
      </div>
    </section>
  );
};

export default CoResidentsRoomSummaryCard;
