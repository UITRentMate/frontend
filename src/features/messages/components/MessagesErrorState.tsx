import React from 'react';
import { AlertCircle } from 'lucide-react';

import Button from '@/components/ui/Button';

import type { MessagesErrorStateProps } from '../types';

export const MessagesErrorState: React.FC<MessagesErrorStateProps> = ({
  variant,
  isFetching = false,
  hasActiveFilters = false,
  onRetry,
  onResetFilters,
  onNavigateLogin,
  onNavigateHome,
}) => {
  if (variant === 'session') {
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
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không xác định được phiên người dùng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Vui lòng đăng nhập lại để tiếp tục xem tin nhắn của bạn.
        </p>
        <div className="pt-2">
          <Button type="button" variant="primary" size="sm" onClick={onNavigateLogin}>
            Đăng nhập lại
          </Button>
        </div>
      </div>
    );
  }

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
      <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
        Không thể tải danh sách tin nhắn
      </h1>
      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
        Đã xảy ra sự cố kết nối khi tải danh sách tin nhắn của bạn. Vui lòng thử lại.
      </p>
      <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
        {onRetry && (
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
        {hasActiveFilters && onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="w-full sm:w-auto"
          >
            Xóa bộ lọc
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onNavigateHome}
          className="w-full sm:w-auto"
        >
          Về trang chủ
        </Button>
      </div>
    </div>
  );
};

export default MessagesErrorState;
