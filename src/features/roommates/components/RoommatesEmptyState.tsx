import React from 'react';
import { UserCheck, UserPlus, Users } from 'lucide-react';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

import type { RoommatesEmptyStateProps } from '../types';

function resolveEmptyStateMeta(variant: RoommatesEmptyStateProps['variant']) {
  if (variant === 'NO_PROFILE') {
    return {
      icon: <UserPlus className="w-6 h-6 text-brand-500" aria-hidden="true" />,
      title: 'Bạn chưa tạo hồ sơ ghép trọ',
      description:
        'Hãy thiết lập hồ sơ ghép trọ (ngân sách, khu vực, thói quen sinh hoạt) để hệ thống gợi ý bạn ở ghép phù hợp.',
      actionLabel: 'Tạo hồ sơ ghép trọ',
      isFilterReset: false,
    };
  }
  if (variant === 'MATCHING_DISABLED') {
    return {
      icon: <UserCheck className="w-6 h-6 text-brand-500" aria-hidden="true" />,
      title: 'Bạn đang tắt chế độ tìm bạn ở ghép',
      description:
        'Bật trạng thái tìm bạn trong hồ sơ ghép trọ của tôi để xem danh sách ứng viên tương thích và gửi lời mời kết nối.',
      actionLabel: 'Mở hồ sơ ghép trọ của tôi',
      isFilterReset: false,
    };
  }
  return {
    icon: <Users className="w-6 h-6 text-brand-500" aria-hidden="true" />,
    title: 'Không tìm thấy ứng viên phù hợp',
    description:
      'Chưa có ứng viên nào khớp với tiêu chí lọc hiện tại. Hãy nới rộng ngân sách hoặc khôi phục bộ lọc mặc định.',
    actionLabel: 'Khôi phục bộ lọc mặc định',
    isFilterReset: true,
  };
}

/**
 * Empty state panel covering missing profile, disabled matching, and zero search results.
 */
export const RoommatesEmptyState: React.FC<RoommatesEmptyStateProps> = ({
  variant,
  onOpenMyProfile,
  onResetFilters,
}) => {
  const meta = resolveEmptyStateMeta(variant);

  return (
    <EmptyState
      icon={meta.icon}
      title={meta.title}
      description={meta.description}
      actionElement={
        <Button
          type="button"
          variant={meta.isFilterReset ? 'outline' : 'primary'}
          size="sm"
          onClick={meta.isFilterReset ? onResetFilters : onOpenMyProfile}
        >
          {meta.actionLabel}
        </Button>
      }
    />
  );
};

export default RoommatesEmptyState;
