import React from 'react';
import { ArrowRight, ClipboardCheck } from 'lucide-react';

import { canInspectIncident } from '../utils/validation';
import type { IncidentPendingBannerProps } from '../types';

export const IncidentPendingBanner: React.FC<IncidentPendingBannerProps> = ({
  incident,
  onInspectIncident,
  onViewDetail,
}) => {
  const canInspect = canInspectIncident(incident);

  return (
    <aside
      aria-label={`Thông báo nghiệm thu sự cố ${incident.incidentCode}`}
      className="w-full bg-settled-soft border border-settled-border rounded-lg px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-soft-xs"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-md bg-brand-100 text-brand-500 flex items-center justify-center shrink-0"
        >
          <ClipboardCheck className="w-4 h-4" />
        </div>

        <p className="text-xs sm:text-sm text-brand-700 leading-relaxed">
          Sự cố{' '}
          <strong className="font-bold text-brand-600">{incident.incidentCode}</strong> đang
          chờ bạn nghiệm thu.
          {incident.inspectionDeadline ? (
            <>
              {' '}
              Vui lòng kiểm tra kết quả trước ngày{' '}
              <strong className="font-bold text-brand-600">
                {incident.inspectionDeadline}
              </strong>
              .
            </>
          ) : (
            ' Vui lòng kiểm tra kết quả sửa chữa.'
          )}
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
        {incident.viewerRole === 'CO_RESIDENT' && (
          <span className="text-[11px] font-medium text-text-muted">
            Chỉ chủ hợp đồng được nghiệm thu
          </span>
        )}
        <button
          type="button"
          onClick={() => (canInspect ? onInspectIncident(incident) : onViewDetail(incident))}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 whitespace-nowrap cursor-pointer rounded-xs px-1.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>{canInspect ? 'Nghiệm thu ngay' : 'Xem chi tiết'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};

export default IncidentPendingBanner;
