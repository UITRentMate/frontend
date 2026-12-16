import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

export const ContractsBreadcrumbHeader: React.FC = () => {
  return (
    <header className="w-full flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs sm:text-sm">
        <Link
          to={ROUTES.HOME}
          className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          Trang chủ
        </Link>
        <span aria-hidden="true" className="text-text-disabled select-none">
          /
        </span>
        <Link
          to={ROUTES.PROFILE}
          className="text-text-muted hover:text-brand-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          Tài khoản cá nhân
        </Link>
        <span aria-hidden="true" className="text-text-disabled select-none">
          /
        </span>
        <span aria-current="page" className="font-medium text-text-primary">
          Hợp đồng của tôi
        </span>
      </nav>

      <div className="pb-6 border-b border-border-subtle flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-[30px] font-heading font-bold text-text-primary tracking-tight leading-tight">
          Hợp đồng của tôi
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-text-secondary leading-relaxed">
          Theo dõi thông tin và trạng thái các hợp đồng thuê phòng của bạn. Hợp đồng được ký kết
          bằng văn bản ngoài nền tảng; RentMate hỗ trợ lưu trữ, đối soát và theo dõi thông tin dịch
          vụ minh bạch.
        </p>
      </div>
    </header>
  );
};

export default ContractsBreadcrumbHeader;
