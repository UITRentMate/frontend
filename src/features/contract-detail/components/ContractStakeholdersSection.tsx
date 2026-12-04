import React from 'react';
import { Link } from 'react-router-dom';

import chatBubbleSvg from '@/assets/contract-detail/chat-bubble.svg';
import legalRepSvg from '@/assets/contract-detail/legal-rep.svg';
import locationPinSvg from '@/assets/contract-detail/location-pin.svg';
import sectionStakeholdersSvg from '@/assets/contract-detail/section-stakeholders.svg';
import verifiedBadgeSvg from '@/assets/contract-detail/verified-badge.svg';
import { ROUTES } from '@/routes/paths';

import { formatPartyInitials } from '../utils/validation';
import { ContractCoResidentsRow } from './ContractCoResidentsRow';
import type { ContractStakeholdersSectionProps } from '../types';

export const ContractStakeholdersSection: React.FC<ContractStakeholdersSectionProps> = ({
  room,
  landlord,
  primaryTenant,
  coResidents,
  isCoResidentsExpanded,
  onToggleCoResidents,
  onMessageLandlord,
}) => {
  const roomDetailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);

  return (
    <section
      aria-labelledby="stakeholders-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="border-b border-border-subtle pb-4 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-sm bg-brand-50 flex items-center justify-center shrink-0">
          <img src={sectionStakeholdersSvg} alt="" aria-hidden="true" className="shrink-0" />
        </div>
        <h2 id="stakeholders-heading" className="text-base font-semibold text-text-primary">
          Tổng quan &amp; Các bên liên quan
        </h2>
      </div>

      <dl className="flex flex-col divide-y divide-border-subtle/70">
        <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
          <dt className="text-sm sm:text-base text-text-secondary sm:w-56 shrink-0">
            Căn hộ cho thuê
          </dt>
          <dd className="flex-1 flex flex-col gap-1">
            <Link
              to={roomDetailPath}
              className="text-sm sm:text-base font-semibold text-text-primary hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 w-fit"
            >
              {room.title}
            </Link>
            <div className="flex items-start gap-1.5 text-sm sm:text-base text-text-muted">
              <img src={locationPinSvg} alt="" aria-hidden="true" className="shrink-0 mt-1.5" />
              <span>{room.address}</span>
            </div>
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <dt className="text-sm sm:text-base text-text-secondary sm:w-56 shrink-0">
            Bên cho thuê (Chủ trọ)
          </dt>
          <dd className="flex-1 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-pill bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center shrink-0">
                {formatPartyInitials(landlord.name)}
              </div>
              <div className="flex flex-col">
                <span className="text-sm sm:text-base font-semibold text-text-primary">
                  {landlord.name}
                </span>
                {landlord.isIdentityVerified && (
                  <span className="inline-flex items-center gap-1 text-xs text-secondary-700">
                    <img src={verifiedBadgeSvg} alt="" aria-hidden="true" className="shrink-0" />
                    <span>Đã xác minh định danh</span>
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onMessageLandlord}
              className="bg-brand-50 hover:bg-brand-100 text-brand-500 text-xs font-medium px-3 py-1.5 rounded-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <img src={chatBubbleSvg} alt="" aria-hidden="true" className="shrink-0" />
              <span>Nhắn tin trao đổi</span>
            </button>
          </dd>
        </div>

        <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <dt className="text-sm sm:text-base text-text-secondary sm:w-56 shrink-0">
            Bên thuê (Chủ hợp đồng)
          </dt>
          <dd className="flex-1 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-pill bg-brand-500 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {formatPartyInitials(primaryTenant.name)}
              </div>
              <div className="flex flex-col">
                <span className="text-sm sm:text-base font-semibold text-text-primary">
                  {primaryTenant.name}
                </span>
                <span className="text-xs text-text-muted">{primaryTenant.roleDescription}</span>
              </div>
            </div>
            <span className="bg-brand-50 border border-brand-200 rounded-xs px-2.5 py-1 inline-flex items-center gap-1 text-xs font-medium text-brand-500">
              <img src={legalRepSvg} alt="" aria-hidden="true" className="shrink-0" />
              <span>{primaryTenant.legalBadgeLabel}</span>
            </span>
          </dd>
        </div>

        <ContractCoResidentsRow
          room={room}
          coResidents={coResidents}
          isExpanded={isCoResidentsExpanded}
          onToggle={onToggleCoResidents}
        />
      </dl>
    </section>
  );
};

export default ContractStakeholdersSection;
