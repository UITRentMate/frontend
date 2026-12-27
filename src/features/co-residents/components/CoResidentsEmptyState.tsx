import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import { UsersIcon } from '@/components/ui/icons';

import type { CoResidentsEmptyStateProps } from '../types';

export const CoResidentsEmptyState: React.FC<CoResidentsEmptyStateProps> = ({ contractId }) => {
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(
    ':id',
    encodeURIComponent(contractId)
  );

  return (
    <div className="bg-surface-card border border-border-subtle rounded-lg p-8 sm:p-10 text-center flex flex-col items-center gap-3 shadow-soft-xs">
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-pill bg-brand-50 text-brand-500 flex items-center justify-center"
      >
        <UsersIcon className="w-6 h-6" />
      </div>

      <h3 className="font-heading text-base sm:text-lg font-bold text-text-primary">
        Chưa có người ở cùng nào được ghi nhận
      </h3>

      <p className="max-w-md text-xs sm:text-sm text-text-muted leading-relaxed">
        Hợp đồng thuê phòng hiện chỉ ghi nhận chủ hợp đồng chính cư trú. Khi có thành viên ở cùng
        được đăng ký hợp lệ trên hợp đồng, thông tin sẽ hiển thị tại đây.
      </p>

      <div className="pt-2">
        <Link
          to={contractDetailPath}
          className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-brand-50 hover:bg-brand-100 text-brand-500 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Quay lại chi tiết hợp đồng
        </Link>
      </div>
    </div>
  );
};

export default CoResidentsEmptyState;
