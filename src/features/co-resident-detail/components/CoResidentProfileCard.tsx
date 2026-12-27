import React from 'react';

import statusValidSvg from '@/assets/co-resident-detail/status-valid.svg';
import {
  formatJoinedDateLabel,
  formatMemberInitials,
  maskContactPhone,
} from '@/utils';

import {
  CO_RESIDENT_BADGE_LABELS,
  CO_RESIDENT_RECORD_STATUS_LABELS,
  CO_RESIDENT_ROLE_DESCRIPTIONS,
  PHONE_MASKING_POLICY_NOTE,
} from '../constants';
import { resolveAuthorityScopeLabel } from '../utils/validation';
import type { CoResidentProfileCardProps } from '../types';

export const CoResidentProfileCard: React.FC<CoResidentProfileCardProps> = ({
  contractCode,
  resident,
}) => {
  return (
    <article
      aria-labelledby="co-resident-profile-heading"
      className="bg-surface-card border border-border-subtle rounded-lg shadow-soft-xs overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-6 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-16 h-16 rounded-pill bg-brand-50 border border-brand-200 text-brand-500 font-heading text-xl font-bold flex items-center justify-center shrink-0 overflow-hidden">
          {resident.avatarUrl ? (
            <img
              src={resident.avatarUrl}
              alt={resident.fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{formatMemberInitials(resident.fullName)}</span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="co-resident-profile-heading"
              className="font-heading text-xl sm:text-[22px] font-bold text-text-primary tracking-tight"
            >
              {resident.fullName}
            </h2>
            <span className="bg-brand-50 border border-brand-100 rounded-xs px-2.5 py-1 text-xs font-medium text-brand-500">
              {CO_RESIDENT_BADGE_LABELS[resident.role]}
            </span>
          </div>
          <p className="text-xs text-text-secondary">
            Thành viên cư trú được ghi nhận theo hợp đồng {contractCode}.
          </p>
        </div>
      </div>

      <dl className="px-5 sm:px-6 divide-y divide-border-subtle">
        <div className="py-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0">Họ và tên đầy đủ</dt>
          <dd className="flex-1 font-heading text-base font-semibold text-text-primary">
            {resident.fullName}
          </dd>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0">Vai trò trong phòng</dt>
          <dd className="flex-1 font-heading text-sm font-medium text-text-primary">
            {CO_RESIDENT_ROLE_DESCRIPTIONS[resident.role]}
          </dd>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0 sm:pt-0.5">
            Số điện thoại liên hệ
          </dt>
          <dd className="flex-1 flex flex-col gap-0.5">
            <span className="font-heading text-base font-semibold text-text-primary tracking-wide">
              {resident.phone ? maskContactPhone(resident.phone) : 'Chưa công khai'}
            </span>
            <span className="text-[11px] font-semibold text-text-muted">
              {PHONE_MASKING_POLICY_NOTE}
            </span>
          </dd>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0">Ngày bắt đầu cư trú</dt>
          <dd className="flex-1 font-heading text-sm font-medium text-text-primary">
            {formatJoinedDateLabel(resident.joinedDate)}
          </dd>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0">Tình trạng ghi nhận</dt>
          <dd className="flex-1">
            {resident.status === 'ACTIVE' ? (
              <span className="inline-flex items-center gap-1.5 bg-success-soft border border-success-border rounded-xs px-2.5 py-1 text-xs font-bold text-secondary-700">
                <img src={statusValidSvg} alt="" aria-hidden="true" className="shrink-0" />
                <span>{CO_RESIDENT_RECORD_STATUS_LABELS.ACTIVE}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-surface-muted/70 border border-border-subtle rounded-xs px-2.5 py-1 text-xs font-semibold text-text-secondary">
                <span>{CO_RESIDENT_RECORD_STATUS_LABELS.MOVED_OUT}</span>
              </span>
            )}
          </dd>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <dt className="text-sm text-text-secondary sm:w-64 shrink-0">Phạm vi thẩm quyền</dt>
          <dd className="flex-1 text-sm italic text-text-secondary">
            {resolveAuthorityScopeLabel(resident.authorityScopeNote)}
          </dd>
        </div>
      </dl>
    </article>
  );
};

export default CoResidentProfileCard;
