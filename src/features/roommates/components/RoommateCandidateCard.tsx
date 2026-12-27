import React from 'react';
import { Check, GraduationCap, MapPin, UserPlus, Wallet } from 'lucide-react';

import Button from '@/components/ui/Button';

import { formatRoommateBudgetMillion } from '../utils/validation';
import type { RoommateCandidateCardProps } from '../types';

/**
 * Candidate profile card displaying compatibility score, key details, view-profile, and connect actions.
 */
export const RoommateCandidateCard: React.FC<RoommateCandidateCardProps> = ({
  candidate,
  isSendingConnection,
  onViewProfile,
  onSendConnection,
}) => {
  const genderLabel = candidate.gender === 'FEMALE' ? 'Nữ' : 'Nam';

  return (
    <article className="bg-surface-card border border-border-subtle rounded-lg px-5 py-4 shadow-soft-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-shadow hover:shadow-soft-sm">
      <div className="flex items-start gap-4 min-w-0 flex-1">
        <div
          aria-hidden="true"
          className="w-12 h-12 rounded-md bg-brand-50 border border-brand-100 text-brand-600 font-heading font-bold text-xs flex items-center justify-center text-center leading-tight shrink-0 px-1"
        >
          {candidate.code}
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
          <h3 className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug break-words">
            {candidate.displayName} · {candidate.age} tuổi · {genderLabel}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden="true" />
              <span>{candidate.university}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden="true" />
              <span>Khu vực: {candidate.districtLabel}</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
            <Wallet className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden="true" />
            <span>Ngân sách: {formatRoommateBudgetMillion(candidate.monthlyBudgetMillion)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5 pt-3 xl:pt-0 border-t xl:border-t-0 border-border-subtle shrink-0">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-success-soft border border-success-border text-secondary-700 text-xs font-semibold whitespace-nowrap">
          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-pill bg-success" />
          <span>Độ phù hợp: {candidate.matchScore}%</span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewProfile(candidate)}
        >
          Xem hồ sơ
        </Button>

        {candidate.connectionSent ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled
            className="inline-flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Đã gửi lời mời</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isSendingConnection}
            disabled={isSendingConnection}
            onClick={() => onSendConnection(candidate)}
            className="inline-flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gửi kết nối</span>
          </Button>
        )}
      </div>
    </article>
  );
};

export default RoommateCandidateCard;
