import React from 'react';

import arrowRightSvg from '@/assets/co-residents/arrow-right.svg';

import { CO_RESIDENT_ROLE_LABELS, CO_RESIDENT_STATUS_LABELS } from '../constants';
import {
  formatJoinedDateLabel,
  formatMemberInitials,
  maskContactPhone,
} from '../utils/validation';
import type { CoResidentCardProps } from '../types';

export const CoResidentCard: React.FC<CoResidentCardProps> = ({
  member,
  isExpanded,
  onToggleDetail,
}) => {
  const detailPanelId = `co-resident-detail-${member.id}`;

  return (
    <article className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-pill bg-brand-50 border border-brand-100 text-brand-500 font-heading text-base font-bold flex items-center justify-center shrink-0 overflow-hidden">
            {member.avatarUrl ? (
              <img
                src={member.avatarUrl}
                alt={member.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{formatMemberInitials(member.fullName)}</span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-base font-bold text-text-primary">
                {member.fullName}
              </h3>
              <span className="bg-brand-50 border border-brand-100 rounded-pill px-2.5 py-0.5 font-heading text-xs font-semibold text-brand-500">
                {CO_RESIDENT_ROLE_LABELS[member.role]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              <span>
                SĐT liên hệ:{' '}
                <strong className="font-medium text-text-secondary">
                  {maskContactPhone(member.phone)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-border-subtle">
                •
              </span>
              <span>
                Bắt đầu cư trú:{' '}
                <strong className="font-medium text-text-secondary">
                  {formatJoinedDateLabel(member.joinedDate)}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center sm:justify-end">
          {/* shortcut: inline quick-view until screen 75:242 (/contracts/:id/co-residents/:memberId) is merged */}
          <button
            type="button"
            onClick={() => onToggleDetail(member.id)}
            aria-expanded={isExpanded}
            aria-controls={detailPanelId}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm font-heading text-sm font-semibold text-brand-500 hover:bg-brand-50 hover:text-brand-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <span>{isExpanded ? 'Thu gọn' : 'Xem chi tiết'}</span>
            <img src={arrowRightSvg} alt="" aria-hidden="true" className="shrink-0" />
          </button>
        </div>
      </div>

      {isExpanded && (
        <dl
          id={detailPanelId}
          className="pt-3.5 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
        >
          <div className="flex flex-col gap-0.5">
            <dt className="text-text-muted">Trạng thái cư trú</dt>
            <dd className="font-semibold text-text-primary">
              {CO_RESIDENT_STATUS_LABELS[member.status]}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-text-muted">Ghi nhận lưu trú</dt>
            <dd className="font-medium text-text-secondary">
              {member.relationshipLabel || 'Người ở cùng được ghi nhận trong hợp đồng'}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-text-muted">Mã hồ sơ cư trú</dt>
            <dd className="font-medium text-text-secondary">{member.id.toUpperCase()}</dd>
          </div>
        </dl>
      )}
    </article>
  );
};

export default CoResidentCard;
