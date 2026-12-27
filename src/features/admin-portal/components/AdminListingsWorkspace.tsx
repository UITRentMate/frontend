import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminListingMutations, useAdminListingsList } from '../hooks/useAdminListings';
import { buildAdminListingsCsv } from '../utils/listingHelpers';
import { AdminListingsView } from './AdminListingsView';

export function AdminListingsWorkspace() {
  const navigate = useNavigate();
  const list = useAdminListingsList();
  const mutations = useAdminListingMutations();

  if (list.isLoading && list.listings.length === 0) {
    return <Loading message="Đang tải danh sách tin đăng..." />;
  }

  if (list.isError && list.listings.length === 0) {
    return (
      <EmptyState
        title="Không thể tải danh sách tin đăng"
        description={
          list.error instanceof Error
            ? list.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void list.refetch();
        }}
      />
    );
  }

  const handleExportCsv = () => {
    const csv = buildAdminListingsCsv(list.filteredListings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rentmate-listings.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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

      <AdminListingsView
        listings={list.filteredListings}
        paginatedListings={list.paginatedListings}
        stats={list.stats}
        areaOptions={list.areaOptions}
        landlordOptions={list.landlordOptions}
        filters={list.filters}
        currentPage={list.currentPage}
        totalPages={list.totalPages}
        pageSize={list.pageSize}
        isRefreshing={list.isFetching}
        onChangeFilters={list.updateFilters}
        onResetFilters={list.resetFilters}
        onChangePage={list.setCurrentPage}
        onChangePageSize={list.setPageSize}
        onRefresh={() => {
          void list.refetch();
        }}
        onExportCsv={handleExportCsv}
        onSelectListing={(listingId) =>
          navigate(
            ROUTES.ADMIN_LISTING_DETAIL.replace(
              ':listingId',
              encodeURIComponent(listingId),
            ),
          )
        }
      />
    </div>
  );
}
