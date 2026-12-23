import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import {
  useAdminListingDetail,
  useAdminListingMutations,
} from '../hooks/useAdminListings';
import type {
  AdminListingModerationInput,
  AdminListingModerationMode,
} from '../types';
import { AdminListingActionModal } from './AdminListingActionModal';
import { AdminListingDetailView } from './AdminListingDetailView';

export function AdminListingDetailWorkspace() {
  const { listingId = '' } = useParams<{ listingId: string }>();
  const navigate = useNavigate();
  const detailQuery = useAdminListingDetail(listingId);
  const mutations = useAdminListingMutations();

  const [moderationMode, setModerationMode] =
    useState<AdminListingModerationMode | null>(null);

  if (detailQuery.isLoading && !detailQuery.listing) {
    return <Loading message="Đang tải chi tiết tin đăng..." />;
  }

  if (detailQuery.isError && !detailQuery.listing) {
    return (
      <EmptyState
        title="Không thể tải chi tiết tin đăng"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_LISTINGS)}
      />
    );
  }

  const listing = detailQuery.listing;
  if (!listing) {
    return (
      <EmptyState
        title="Không tìm thấy tin đăng"
        description="Tin đăng không tồn tại hoặc mã tin đăng không hợp lệ."
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_LISTINGS)}
      />
    );
  }

  const handleConfirmModeration = async (
    input: AdminListingModerationInput,
  ): Promise<boolean> => {
    try {
      await mutations.moderateListing(input);
      setModerationMode(null);
      return true;
    } catch {
      return false;
    }
  };

  const handleMarkReportReviewed = async (
    reportId: string,
    reviewNote: string,
  ): Promise<boolean> => {
    try {
      await mutations.reviewReport({
        listingId: listing.id,
        reportId,
        reviewNote,
      });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {mutations.feedbackError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {mutations.feedbackError}
          </span>
          <button
            type="button"
            onClick={mutations.clearFeedback}
            aria-label="Đóng thông báo lỗi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {mutations.feedbackSuccess && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-secondary-700"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {mutations.feedbackSuccess}
          </span>
          <button
            type="button"
            onClick={mutations.clearFeedback}
            aria-label="Đóng thông báo thành công"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <AdminListingDetailView
        key={listing.id}
        listing={listing}
        isRefreshing={detailQuery.isFetching}
        isMutating={mutations.isMutating}
        onBackToList={() => navigate(ROUTES.ADMIN_LISTINGS)}
        onRefresh={() => {
          void detailQuery.refetch();
        }}
        onOpenModerationModal={setModerationMode}
        onViewLandlordProfile={(userId) =>
          navigate(
            ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(userId)),
          )
        }
        onMarkReportReviewed={handleMarkReportReviewed}
      />

      <AdminListingActionModal
        isOpen={Boolean(moderationMode)}
        listing={listing}
        mode={moderationMode ?? 'force_hide'}
        isPending={mutations.isMutating}
        onClose={() => setModerationMode(null)}
        onConfirm={handleConfirmModeration}
      />
    </div>
  );
}
