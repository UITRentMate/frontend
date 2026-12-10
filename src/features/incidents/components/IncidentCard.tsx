import React from 'react';
import { ArrowRight, Bell, Clock, DoorOpen } from 'lucide-react';

import Button from '@/components/ui/Button';

import { INCIDENT_STATUS_VISUAL_META, INCIDENT_VIEWER_ROLE_META } from '../constants';
import { canInspectIncident } from '../utils/validation';
import type { IncidentCardProps } from '../types';

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onViewDetail,
  onInspectIncident,
}) => {
  const statusMeta = INCIDENT_STATUS_VISUAL_META[incident.status] ?? INCIDENT_STATUS_VISUAL_META.NEW;
  const roleMeta = INCIDENT_VIEWER_ROLE_META[incident.viewerRole] ?? INCIDENT_VIEWER_ROLE_META.PRIMARY_TENANT;
  const canInspect = canInspectIncident(incident);
  const isPendingInspection = incident.status === 'PENDING_INSPECTION';

  return (
    <article
      className={`bg-surface-card ${statusMeta.cardBorderClassName} rounded-lg px-5 py-4 sm:py-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-shadow hover:shadow-soft-sm`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="font-heading text-sm sm:text-base font-bold text-text-primary tracking-tight">
            {incident.incidentCode}
          </span>
          <span aria-hidden="true" className="text-text-disabled">
            •
          </span>
          <h2 className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug">
            {incident.title}
          </h2>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
          >
            {statusMeta.label}
          </span>
          {isPendingInspection && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill bg-brand-50 border border-brand-100 text-brand-600 text-xs font-semibold">
              <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Cần bạn kiểm tra kết quả</span>
            </span>
          )}
          {incident.viewerRole === 'CO_RESIDENT' && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] font-semibold ${roleMeta.badgeClassName}`}
            >
              {roleMeta.label}
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
          {incident.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <DoorOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{incident.roomShortLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{incident.reportedAt}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col items-start sm:items-end justify-center gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-border-subtle shrink-0">
        {canInspect ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            aria-label={`Nghiệm thu và xem chi tiết sự cố ${incident.incidentCode}`}
            onClick={() => onInspectIncident(incident)}
            className="gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Nghiệm thu / Chi tiết</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          <>
            <button
              type="button"
              aria-label={`Xem chi tiết sự cố ${incident.incidentCode}`}
              onClick={() => onViewDetail(incident)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 whitespace-nowrap cursor-pointer rounded-xs px-2 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              <span>Xem chi tiết</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            {isPendingInspection && incident.viewerRole === 'CO_RESIDENT' && (
              <span className="text-[11px] text-text-muted px-2">
                Chỉ chủ hợp đồng được nghiệm thu
              </span>
            )}
          </>
        )}
      </div>
    </article>
  );
};

export default IncidentCard;
