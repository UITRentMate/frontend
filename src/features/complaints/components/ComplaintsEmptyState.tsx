import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

import type { ComplaintsEmptyStateProps } from '../types';

export const ComplaintsEmptyState: React.FC<ComplaintsEmptyStateProps> = ({
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <EmptyState
      icon={<ShieldAlert className="w-6 h-6 text-brand-500" aria-hidden="true" />}
      title={
        hasActiveFilters
          ? 'Không tìm thấy khiếu nại phù hợp'
          : 'Bạn chưa gửi khiếu nại nào'
      }
      description={
        hasActiveFilters
          ? 'Không có khiếu nại nào khớp với từ khóa hoặc trạng thái đang chọn. Bạn có thể xóa bộ lọc để xem toàn bộ danh sách.'
          : 'Bạn có thể gửi khiếu nại trực tiếp từ trang Sự cố nếu sự cố vẫn ở trạng thái Mới quá 72 giờ chưa được phản hồi.'
      }
      actionElement={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Xóa bộ lọc
          </Button>
        ) : (
          <Link
            to={ROUTES.INCIDENTS}
            className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Xem danh sách sự cố
          </Link>
        )
      }
    />
  );
};

export default ComplaintsEmptyState;
