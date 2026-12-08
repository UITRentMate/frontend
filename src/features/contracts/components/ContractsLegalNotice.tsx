import React from 'react';

import legalInfoIcon from '@/assets/contracts/920f9.svg';

export const ContractsLegalNotice: React.FC = () => {
  return (
    <section
      aria-labelledby="contracts-legal-notice-heading"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex items-start gap-3.5"
    >
      <img src={legalInfoIcon} alt="" aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="flex flex-col gap-1 text-sm">
        <h2 id="contracts-legal-notice-heading" className="font-semibold text-text-primary">
          Lưu ý về hợp đồng thuê phòng tại RentMate
        </h2>
        <p className="text-text-secondary leading-relaxed">
          RentMate lưu trữ và hỗ trợ theo dõi thông tin hợp đồng. Việc ký kết được thực hiện bên
          ngoài nền tảng.
        </p>
      </div>
    </section>
  );
};

export default ContractsLegalNotice;
