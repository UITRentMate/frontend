import React from 'react';
import { ShieldCheck } from 'lucide-react';

import { COMPLAINT_INFO_NOTICE } from '../constants';

export const ComplaintsAuthorityNotice: React.FC = () => {
  return (
    <aside
      aria-label="Lưu ý tiếp nhận khiếu nại"
      className="w-full flex items-start sm:items-center gap-2 text-xs text-text-muted pt-1"
    >
      <ShieldCheck
        className="w-4 h-4 text-brand-400 shrink-0 mt-0.5 sm:mt-0"
        aria-hidden="true"
      />
      <p className="leading-relaxed">
        {COMPLAINT_INFO_NOTICE.authorityPrefix}
        <strong className="font-semibold text-text-primary">
          {COMPLAINT_INFO_NOTICE.authorityHighlight}
        </strong>
        {COMPLAINT_INFO_NOTICE.authoritySuffix}
      </p>
    </aside>
  );
};

export default ComplaintsAuthorityNotice;
