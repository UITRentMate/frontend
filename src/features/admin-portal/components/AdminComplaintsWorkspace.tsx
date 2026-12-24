import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import {
  useAdminComplaintMutations,
  useAdminComplaintsList,
} from '../hooks/useAdminComplaintsAudit';
import {
  buildAdminComplaintsCsv,
  triggerCsvDownload,
} from '../utils/complaintAuditHelpers';
import { AdminComplaintsView } from './AdminComplaintsView';

export function AdminComplaintsWorkspace() {
  const navigate = useNavigate();
  const list = useAdminComplaintsList();
  const mutations = useAdminComplaintMutations();

  if (list.isLoading && list.complaints.length === 0) {
    return <Loading message="Đang tải danh sách khiếu nại..." />;
  }

  if (list.isError && list.complaints.length === 0) {
    return (
      <EmptyState
        title="Không thể tải danh sách khiếu nại"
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
    const csv = buildAdminComplaintsCsv(list.filteredComplaints);
    triggerCsvDownload(csv, 'rentmate-complaints.csv');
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
          <button type="button" onClick={mutations.clearFeedback} aria-label="Đóng thông báo lỗi">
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

      <AdminComplaintsView
        complaints={list.filteredComplaints}
        paginatedComplaints={list.paginatedComplaints}
        stats={list.stats}
        reasonOptions={list.reasonOptions}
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
        onSelectComplaint={(complaintId) =>
          navigate(
            ROUTES.ADMIN_COMPLAINT_DETAIL.replace(
              ':complaintId',
              encodeURIComponent(complaintId),
            ),
          )
        }
      />
    </div>
  );
}
