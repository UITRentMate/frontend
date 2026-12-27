import React from 'react';
import { Info, ShieldCheck } from 'lucide-react';

import { COMPLAINT_INFO_NOTICE } from '../constants';
import type { ComplaintsInfoNoticeBannerProps } from '../types';

export const ComplaintsInfoNoticeBanner: React.FC<ComplaintsInfoNoticeBannerProps> = ({
  activeComplaint,
  onNavigateToIncidents,
  onViewComplaint,
}) => {
  return (
    <aside
      aria-label="Thông tin quy trình tiếp nhận khiếu nại"
      className="w-full bg-settled-soft border border-settled-border rounded-lg px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-soft-xs"
    >
      <div className="flex flex-wrap items-start sm:items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-text-secondary min-w-0">
        <Info className="w-4 h-4 text-brand-500 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span className="font-medium text-text-primary">
          {COMPLAINT_INFO_NOTICE.slaRuleText}
        </span>

        {activeComplaint && (
          <>
            <span aria-hidden="true" className="hidden sm:inline text-text-disabled">
              •
            </span>
            <span className="inline-flex flex-wrap items-center gap-1 text-xs text-text-secondary">
              <span>Sự cố</span>
              <button
                type="button"
                aria-label={`Xem sự cố liên kết ${activeComplaint.linkedIncidentCode}`}
                onClick={onNavigateToIncidents}
                className="font-bold text-text-primary hover:text-brand-600 underline-offset-2 hover:underline cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                {activeComplaint.linkedIncidentCode}
              </button>
              <span>: Đã gửi khiếu nại -</span>
              <button
                type="button"
                aria-label={`Xem chi tiết khiếu nại ${activeComplaint.complaintCode}`}
                onClick={() => onViewComplaint?.(activeComplaint)}
                className="font-bold text-brand-600 hover:text-brand-700 underline-offset-2 hover:underline cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                {activeComplaint.complaintCode}
              </button>
            </span>
          </>
        )}
      </div>

      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 shrink-0">
        <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
        <span>{COMPLAINT_INFO_NOTICE.receiverLabel}</span>
      </div>
    </aside>
  );
};

export default ComplaintsInfoNoticeBanner;
