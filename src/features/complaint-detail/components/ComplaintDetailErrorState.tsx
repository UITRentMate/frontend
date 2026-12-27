import React from 'react';
import { AlertCircle } from 'lucide-react';

import Button from '@/components/ui/Button';

import type { ComplaintDetailErrorStateProps } from '../types';

function resolveErrorCopy(variant: ComplaintDetailErrorStateProps['variant']) {
  switch (variant) {
    case 'session':
      return {
        title: 'Không xác định được phiên người dùng',
        description: 'Vui lòng đăng nhập lại để tiếp tục xem chi tiết khiếu nại của bạn.',
      };
    case 'invalid-id':
      return {
        title: 'Mã khiếu nại không hợp lệ',
        description:
          'Đường dẫn thiếu mã định danh khiếu nại. Vui lòng quay lại danh sách để chọn khiếu nại cần xem.',
      };
    case 'not-found':
      return {
        title: 'Không tìm thấy khiếu nại',
        description:
          'Khiếu nại này không tồn tại hoặc bạn không có quyền truy cập vào hồ sơ này.',
      };
    default:
      return {
        title: 'Không thể tải chi tiết khiếu nại',
        description:
          'Đã xảy ra sự cố kết nối khi tải thông tin khiếu nại. Vui lòng thử lại sau.',
      };
  }
}

/**
 * Error card component covering session expiry, invalid IDs, forbidden/not-found, and network failures.
 */
export const ComplaintDetailErrorState: React.FC<ComplaintDetailErrorStateProps> = ({
  variant,
  isFetching = false,
  onRetry,
  onBackToList,
  onNavigateLogin,
}) => {
  const { title, description } = resolveErrorCopy(variant);

  return (
    <div
      role="alert"
      className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
    >
      <div
        aria-hidden="true"
        className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center"
      >
        <AlertCircle className="w-6 h-6" />
      </div>
      <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">{title}</h1>
      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{description}</p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        {variant === 'session' && (
          <Button type="button" variant="primary" size="sm" onClick={onNavigateLogin}>
            Đăng nhập lại
          </Button>
        )}
        {variant === 'fetch' && onRetry && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={onRetry}
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
        )}
        {variant !== 'session' && (
          <Button
            type="button"
            variant={variant === 'fetch' ? 'outline' : 'primary'}
            size="sm"
            onClick={onBackToList}
            className="w-full sm:w-auto"
          >
            Quay lại danh sách khiếu nại
          </Button>
        )}
      </div>
    </div>
  );
};

export default ComplaintDetailErrorState;
