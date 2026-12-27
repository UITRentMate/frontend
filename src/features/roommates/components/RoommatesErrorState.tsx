import React from 'react';
import { AlertCircle } from 'lucide-react';

import Button from '@/components/ui/Button';

import type { RoommatesErrorStateProps } from '../types';

/**
 * Error fallback card for missing user sessions or failed roommate list fetches.
 */
export const RoommatesErrorState: React.FC<RoommatesErrorStateProps> = ({
  variant,
  isFetching = false,
  onRetry,
  onNavigateLogin,
  onNavigateHome,
}) => {
  const isSession = variant === 'session';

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
        {isSession
          ? 'Không xác định được phiên người dùng'
          : 'Không thể tải danh sách tìm bạn ở ghép'}
      </h1>
      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
        {isSession
          ? 'Vui lòng đăng nhập lại để tiếp tục tìm bạn ở ghép.'
          : 'Đã xảy ra sự cố kết nối khi tải danh sách ứng viên phù hợp. Vui lòng thử lại.'}
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        {isSession ? (
          <Button type="button" variant="primary" size="sm" onClick={onNavigateLogin}>
            Đăng nhập lại
          </Button>
        ) : (
          <>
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onNavigateHome}
              className="w-full sm:w-auto"
            >
              Về trang chủ
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default RoommatesErrorState;
