import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';

import { LINKED_INCIDENT_STATUS_META } from '../constants';
import { hasNavigableLinkedIncident } from '../utils/validation';
import { ComplaintContractLink } from './ComplaintContractLink';
import type { ComplaintLinkedIncidentCardProps } from '../types';

/**
 * Sidebar card summarizing the linked incident and navigating cleanly to its filtered view.
 */
export const ComplaintLinkedIncidentCard: React.FC<ComplaintLinkedIncidentCardProps> = ({
  incident,
  onViewIncident,
  onOpenContract,
}) => {
  const incidentStatusMeta = Object.hasOwn(LINKED_INCIDENT_STATUS_META, incident.status)
    ? LINKED_INCIDENT_STATUS_META[incident.status]
    : LINKED_INCIDENT_STATUS_META.NEW;
  const canNavigateIncident = hasNavigableLinkedIncident(incident);

  return (
    <section
      aria-labelledby="linked-incident-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
        <h2
          id="linked-incident-heading"
          className="font-heading text-base font-bold text-text-primary"
        >
          Sự cố liên quan
        </h2>
      </div>

      <dl className="flex flex-col gap-3 text-xs sm:text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Mã sự cố</dt>
          <dd className="text-right font-medium text-text-primary">
            {canNavigateIncident ? (
              <button
                type="button"
                onClick={() => onViewIncident(incident.incidentCode)}
                className="font-bold text-brand-500 hover:text-brand-600 underline-offset-2 hover:underline cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                {incident.incidentCode}
              </button>
            ) : (
              <span>{incident.incidentCode}</span>
            )}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Tiêu đề sự cố</dt>
          <dd className="text-right font-medium text-text-primary break-words">{incident.title}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Ngày tạo sự cố</dt>
          <dd className="text-right font-medium text-text-primary">{incident.createdAt}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-muted shrink-0">Trạng thái sự cố</dt>
          <dd>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-xs text-xs font-semibold ${incidentStatusMeta.pillClassName}`}
            >
              {incidentStatusMeta.label}
            </span>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-text-muted shrink-0">Phòng</dt>
          <dd className="text-right font-medium text-text-primary">{incident.roomShortLabel}</dd>
        </div>
        {incident.contractCode && (
          <div className="flex items-start justify-between gap-3">
            <dt className="text-text-muted shrink-0">Hợp đồng</dt>
            <dd className="text-right font-medium text-text-primary">
              <ComplaintContractLink
                contractCode={incident.contractCode}
                contractId={incident.contractId}
                onOpenContract={onOpenContract}
              />
            </dd>
          </div>
        )}
      </dl>

      {canNavigateIncident && (
        <button
          type="button"
          onClick={() => onViewIncident(incident.incidentCode)}
          className="w-full h-10 px-4 rounded-sm bg-brand-50 hover:bg-brand-100 border border-brand-100 text-brand-600 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Xem chi tiết sự cố</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      )}
    </section>
  );
};

export default ComplaintLinkedIncidentCard;
