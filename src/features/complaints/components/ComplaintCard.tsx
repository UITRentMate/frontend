import React from 'react';
import { ArrowRight, CheckCircle2, Hourglass, Link2, SearchCheck } from 'lucide-react';

import { COMPLAINT_STATUS_VISUAL_META, COMPLAINT_VIEWER_ROLE_META } from '../constants';
import type { ComplaintCardProps } from '../types';

export const ComplaintCard: React.FC<ComplaintCardProps> = ({
  complaint,
  onViewDetail,
  onNavigateToIncident,
}) => {
  const statusMeta = Object.hasOwn(COMPLAINT_STATUS_VISUAL_META, complaint.status)
    ? COMPLAINT_STATUS_VISUAL_META[complaint.status]
    : COMPLAINT_STATUS_VISUAL_META.PENDING_RECEPTION;
  const roleMeta = Object.hasOwn(COMPLAINT_VIEWER_ROLE_META, complaint.viewerRole)
    ? COMPLAINT_VIEWER_ROLE_META[complaint.viewerRole]
    : COMPLAINT_VIEWER_ROLE_META.PRIMARY_TENANT;

  const renderStatusIcon = () => {
    if (complaint.status === 'RESOLVED') {
      return <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />;
    }
    if (complaint.status === 'VERIFYING') {
      return <SearchCheck className="w-5 h-5 shrink-0" aria-hidden="true" />;
    }
    return <Hourglass className="w-5 h-5 shrink-0" aria-hidden="true" />;
  };

  return (
    <article className="bg-surface-card border border-border-subtle rounded-lg px-5 py-4 sm:py-5 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-shadow hover:shadow-soft-sm">
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <div
          aria-hidden="true"
          className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${statusMeta.iconBoxClassName}`}
        >
          {renderStatusIcon()}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="font-heading font-bold text-brand-500 tracking-tight">
              {complaint.complaintCode}
            </span>
            <span aria-hidden="true" className="text-text-disabled">
              •
            </span>
            <span className="font-medium text-text-muted">{complaint.roomShortLabel}</span>
            {complaint.viewerRole === 'CO_RESIDENT' && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleMeta.badgeClassName}`}
              >
                {roleMeta.label}
              </span>
            )}
          </div>

          <h2 className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug">
            {complaint.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 shrink-0 text-text-disabled" aria-hidden="true" />
              <span>Liên kết sự cố:</span>
              <button
                type="button"
                aria-label={`Xem sự cố liên kết ${complaint.linkedIncidentCode}`}
                onClick={() => onNavigateToIncident(complaint.linkedIncidentCode)}
                className="font-semibold text-text-primary hover:text-brand-500 hover:underline underline-offset-2 cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                {complaint.linkedIncidentCode}
              </button>
            </span>

            <span aria-hidden="true" className="hidden sm:inline text-text-disabled">
              •
            </span>

            <span>
              Ngày gửi khiếu nại:{' '}
              <strong className="font-medium text-text-secondary">{complaint.submittedAt}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-border-subtle shrink-0">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
        >
          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-pill ${statusMeta.dotClassName}`} />
          <span>{statusMeta.label}</span>
        </span>

        <button
          type="button"
          aria-label={`Xem chi tiết khiếu nại ${complaint.complaintCode}`}
          onClick={() => onViewDetail(complaint)}
          className="h-9 px-3.5 rounded-sm bg-brand-50 hover:bg-brand-100 border border-brand-100 text-xs sm:text-sm font-semibold text-brand-600 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Xem chi tiết</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

export default ComplaintCard;
