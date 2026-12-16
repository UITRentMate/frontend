import React from 'react';
import { ClipboardCheck, Plus } from 'lucide-react';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

import type { IncidentsEmptyStateProps } from '../types';

export const IncidentsEmptyState: React.FC<IncidentsEmptyStateProps> = ({
  hasActiveFilters,
  onResetFilters,
  onReportIncident,
}) => {
  return (
    <EmptyState
      icon={<ClipboardCheck className="w-6 h-6 text-brand-500" aria-hidden="true" />}
      title={
        hasActiveFilters
          ? 'Không tìm thấy sự cố phù hợp'
          : 'Phòng của bạn chưa có sự cố nào'
      }
      description={
        hasActiveFilters
          ? 'Không có sự cố nào khớp với từ khóa hoặc trạng thái đang chọn. Bạn có thể xóa bộ lọc để xem toàn bộ danh sách.'
          : 'Nếu phát hiện hư hỏng điện nước, thiết bị hoặc vấn đề an ninh tại phòng đang thuê, hãy gửi báo sự cố để chủ trọ kịp thời xử lý.'
      }
      actionElement={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Xóa bộ lọc
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onReportIncident}
            className="gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Báo sự cố</span>
          </Button>
        )
      }
    />
  );
};

export default IncidentsEmptyState;
