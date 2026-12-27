import React from 'react';
import { Info } from 'lucide-react';

import { INCIDENT_SLA_NOTICE_TEXT } from '../constants';

export const IncidentsSlaNotice: React.FC = () => {
  return (
    <aside
      aria-label="Lưu ý thời gian xử lý sự cố"
      className="w-full flex items-start sm:items-center gap-2 text-xs text-text-muted pt-1"
    >
      <Info className="w-4 h-4 text-brand-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <p className="leading-relaxed">{INCIDENT_SLA_NOTICE_TEXT}</p>
    </aside>
  );
};

export default IncidentsSlaNotice;
