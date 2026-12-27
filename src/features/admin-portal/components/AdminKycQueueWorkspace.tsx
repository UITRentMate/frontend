import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminPortal } from '../hooks/useAdminPortal';
import { AdminKycQueueView } from './AdminKycQueueView';

export function AdminKycQueueWorkspace() {
  const navigate = useNavigate();
  const vm = useAdminPortal();

  if (vm.isLoading && !vm.overview) {
    return <Loading message="Đang tải hàng đợi thẩm định chủ trọ..." />;
  }

  if (vm.isError && !vm.overview) {
    return (
      <EmptyState
        title="Không thể tải hàng đợi duyệt chủ trọ"
        description={
          vm.error instanceof Error
            ? vm.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  if (!vm.overview) {
    return (
      <EmptyState
        title="Chưa có dữ liệu hồ sơ KYC"
        description="Vui lòng tải lại để đồng bộ hàng đợi mới nhất."
        actionLabel="Tải lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {vm.feedbackError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {vm.feedbackError}
          </span>
          <button type="button" onClick={vm.clearFeedback} aria-label="Đóng thông báo lỗi">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {vm.feedbackSuccess && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-secondary-700"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {vm.feedbackSuccess}
          </span>
          <button type="button" onClick={vm.clearFeedback} aria-label="Đóng thông báo thành công">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <AdminKycQueueView
        overview={vm.overview}
        applications={vm.filteredApplications}
        activeTab={vm.activeTab}
        regionFilter={vm.regionFilter}
        searchQuery={vm.searchQuery}
        tabCounts={vm.tabCounts}
        isRefreshing={vm.isFetching}
        onChangeTab={vm.setActiveTab}
        onChangeRegion={vm.setRegionFilter}
        onChangeSearch={vm.setSearchQuery}
        onResetFilters={vm.resetQueueFilters}
        onRefresh={() => {
          void vm.refetch();
        }}
        onSelectApplication={(kycId) =>
          navigate(ROUTES.ADMIN_LANDLORD_KYC_DETAIL.replace(':kycId', encodeURIComponent(kycId)))
        }
      />
    </div>
  );
}
