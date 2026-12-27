import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

import type { MessagesEmptyStateProps } from '../types';

export const MessagesEmptyState: React.FC<MessagesEmptyStateProps> = ({
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <EmptyState
      icon={<MessageSquare className="w-6 h-6 text-brand-500" aria-hidden="true" />}
      title={
        hasActiveFilters
          ? 'Không tìm thấy cuộc trò chuyện phù hợp'
          : 'Bạn chưa có cuộc trò chuyện nào'
      }
      description={
        hasActiveFilters
          ? 'Không có tin nhắn nào khớp với từ khóa hoặc nhóm hội thoại đang chọn. Bạn có thể xóa bộ lọc để xem toàn bộ danh sách.'
          : 'Khi bạn đặt lịch xem phòng hoặc trao đổi với chủ trọ về hợp đồng thuê phòng, các cuộc trò chuyện sẽ hiển thị tại đây.'
      }
      actionElement={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Xóa bộ lọc
          </Button>
        ) : (
          <Link
            to={ROUTES.ROOMS}
            className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Khám phá phòng trọ
          </Link>
        )
      }
    />
  );
};

export default MessagesEmptyState;
