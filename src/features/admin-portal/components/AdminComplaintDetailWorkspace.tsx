import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import {
  useAdminComplaintDetail,
  useAdminComplaintMutations,
} from '../hooks/useAdminComplaintsAudit';
import type { AdminComplaintActionInput } from '../types';
import { AdminComplaintDetailView } from './AdminComplaintDetailView';

export function AdminComplaintDetailWorkspace() {
  const { complaintId = '' } = useParams<{ complaintId: string }>();
  const navigate = useNavigate();
  const detailQuery = useAdminComplaintDetail(complaintId);
  const mutations = useAdminComplaintMutations();

  if (detailQuery.isLoading && !detailQuery.complaint) {
    return <Loading message="Đang tải hồ sơ khiếu nại..." />;
  }

  if (detailQuery.isError && !detailQuery.complaint) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ khiếu nại"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_COMPLAINTS)}
      />
    );
  }

  const complaint = detailQuery.complaint;
  if (!complaint) {
    return (
      <EmptyState
        title="Không tìm thấy hồ sơ khiếu nại"
        description="Mã khiếu nại không tồn tại hoặc đã bị xóa."
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_COMPLAINTS)}
      />
    );
  }

  const handleSubmitResolution = async (
    input: AdminComplaintActionInput,
  ): Promise<boolean> => {
    try {
      await mutations.resolveComplaint(input);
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

      <AdminComplaintDetailView
        key={complaint.id}
        complaint={complaint}
        isRefreshing={detailQuery.isFetching}
        isMutating={mutations.isMutating}
        onBackToList={() => navigate(ROUTES.ADMIN_COMPLAINTS)}
        onRefresh={() => {
          void detailQuery.refetch();
        }}
        onOpenAuditLogs={(targetCode) =>
          navigate(`${ROUTES.ADMIN_AUDIT_LOGS}?target=${encodeURIComponent(targetCode)}`)
        }
        onViewActorProfile={(actorId) =>
          navigate(
            ROUTES.ADMIN_AUDIT_ACTOR_DETAIL.replace(
              ':actorId',
              encodeURIComponent(actorId),
            ),
          )
        }
        onSubmitResolution={handleSubmitResolution}
      />
    </div>
  );
}
