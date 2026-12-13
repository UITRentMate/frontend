import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

import Button from '@/components/ui/Button';

import type {
  RoommatesNoticeBannerProps,
  RoommatesRefreshBannerProps,
} from '../types';

/**
 * Warning banner shown when background refresh fails while cached candidates are still displayed.
 */
export const RefreshWarningBanner: React.FC<RoommatesRefreshBannerProps> = ({
  isFetching,
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
  >
    <span>
      Chưa thể làm mới danh sách ứng viên mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
    </span>
    <Button
      type="button"
      variant="outline"
      size="sm"
      isLoading={isFetching}
      disabled={isFetching}
      onClick={onRetry}
    >
      Thử cập nhật lại
    </Button>
  </div>
);

/**
 * Dismissible status or error notice banner for roommate actions.
 */
export const NoticeBanner: React.FC<RoommatesNoticeBannerProps> = ({
  tone,
  message,
  onDismiss,
}) => {
  const toneClasses =
    tone === 'success'
      ? 'bg-success-soft border-success-border text-secondary-700'
      : tone === 'error'
        ? 'bg-danger-soft border-danger/30 text-danger'
        : 'bg-settled-soft border-settled-border text-brand-700';
  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`p-3.5 border rounded-md text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${toneClasses}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="hover:opacity-80 p-1 rounded-xs shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
