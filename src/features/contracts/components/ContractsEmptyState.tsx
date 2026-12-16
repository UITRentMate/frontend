import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import { FileTextIcon } from '@/components/ui/icons';

import type { ContractsEmptyStateProps } from '../types';

export const ContractsEmptyState: React.FC<ContractsEmptyStateProps> = ({
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <div className="bg-surface-card border border-border-subtle rounded-lg p-10 text-center flex flex-col items-center gap-3 shadow-soft-xs">
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-pill bg-brand-50 text-brand-500 flex items-center justify-center"
      >
        <FileTextIcon className="w-6 h-6" />
      </div>

      <h2 className="text-base sm:text-lg font-heading font-bold text-text-primary">
        {hasActiveFilters
          ? 'Không tìm thấy hợp đồng phù hợp'
          : 'Bạn chưa có hợp đồng thuê phòng nào'}
      </h2>

      <p className="max-w-md text-xs sm:text-sm text-text-muted leading-relaxed">
        {hasActiveFilters
          ? 'Không có hợp đồng nào khớp với từ khóa hoặc trạng thái đang chọn. Hãy thử điều chỉnh hoặc xóa bộ lọc.'
          : 'Sau khi chủ trọ lập hợp đồng thuê phòng, toàn bộ thông tin thời hạn, giá thuê và đối soát tiền cọc sẽ hiển thị tại đây.'}
      </p>

      <div className="pt-2">
        {hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Xóa bộ lọc
          </Button>
        ) : (
          <Link
            to={ROUTES.ROOMS}
            className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Tìm phòng ngay
          </Link>
        )}
      </div>
    </div>
  );
};

export default ContractsEmptyState;
