import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageSquare } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import { ContractCoResidentsRow } from './ContractCoResidentsRow';
import type { ContractStakeholdersSectionProps } from '../types';

export const ContractStakeholdersSection: React.FC<ContractStakeholdersSectionProps> = ({
  contractId,
  room,
  landlord,
  primaryTenant,
  coResidents,
  onMessageLandlord,
}) => {
  const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);

  return (
    <section
      aria-labelledby="stakeholders-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col gap-3"
    >
      <h2
        id="stakeholders-heading"
        className="text-base font-bold tracking-tight text-ink"
      >
        Các bên &amp; phòng thuê
      </h2>

      <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
        <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4">
          <dt className="text-muted sm:w-44 shrink-0">Phòng thuê</dt>
          <dd className="flex-1 space-y-0.5">
            <Link
              to={roomDetailPath}
              className="font-semibold text-ink hover:text-brand hover:underline"
            >
              {room.title}
            </Link>
            <p className="flex items-start gap-1.5 text-xs text-muted">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-soft" aria-hidden="true" />
              <span>{room.address}</span>
            </p>
          </dd>
        </div>

        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <dt className="text-muted sm:w-44 shrink-0">Chủ trọ</dt>
          <dd className="flex-1 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-ink">{landlord.name}</p>
              {landlord.isIdentityVerified && (
                <p className="text-xs text-muted">Đã xác minh danh tính</p>
              )}
            </div>
            <button
              type="button"
              onClick={onMessageLandlord}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <MessageSquare className="size-3.5 text-muted" aria-hidden="true" />
              Nhắn tin
            </button>
          </dd>
        </div>

        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4">
          <dt className="text-muted sm:w-44 shrink-0">Chủ hợp đồng</dt>
          <dd className="flex-1 font-semibold text-ink">{primaryTenant.name}</dd>
        </div>

        <ContractCoResidentsRow
          contractId={contractId}
          room={room}
          coResidents={coResidents}
        />
      </dl>
    </section>
  );
};

export default ContractStakeholdersSection;
