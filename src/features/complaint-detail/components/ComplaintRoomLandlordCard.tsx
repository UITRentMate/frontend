import React from 'react';
import { Home } from 'lucide-react';

import { ComplaintContractLink } from './ComplaintContractLink';
import type { ComplaintRoomLandlordCardProps } from '../types';

/**
 * Sidebar card summarizing room, lease contract, address, and landlord information.
 */
export const ComplaintRoomLandlordCard: React.FC<ComplaintRoomLandlordCardProps> = ({
  roomContext,
  onOpenContract,
}) => {
  return (
    <section
      aria-labelledby="complaint-room-landlord-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <Home className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
        <h2
          id="complaint-room-landlord-heading"
          className="font-heading text-base font-bold text-text-primary"
        >
          Thông tin phòng &amp; Chủ trọ
        </h2>
      </div>

      <dl className="flex flex-col gap-3 text-xs sm:text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Phòng</dt>
          <dd className="text-right font-medium text-text-primary break-words">
            {roomContext.roomLabel}
          </dd>
        </div>

        {roomContext.contractCode && (
          <div className="flex items-start justify-between gap-3">
            <dt className="text-text-muted shrink-0">Hợp đồng</dt>
            <dd className="text-right font-medium text-text-primary">
              <ComplaintContractLink
                contractCode={roomContext.contractCode}
                contractId={roomContext.contractId}
                onOpenContract={onOpenContract}
              />
            </dd>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Địa chỉ</dt>
          <dd className="text-right font-medium text-text-primary break-words">
            {roomContext.address}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Chủ trọ</dt>
          <dd className="text-right font-medium text-text-primary break-words">
            {roomContext.landlordName}
          </dd>
        </div>
      </dl>
    </section>
  );
};

export default ComplaintRoomLandlordCard;
