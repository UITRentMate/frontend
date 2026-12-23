import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminUserDetail, useAdminUserMutations } from '../hooks/useAdminUsers';
import type {
  AdminUserActionInput,
  AdminUserActionMode,
  AdminUserReportItem,
} from '../types';
import { AdminUserActionModal } from './AdminUserActionModal';
import { AdminUserDetailView } from './AdminUserDetailView';
import { AdminUserReportModal } from './AdminUserReportModal';
import { AdminUserRoommateModal } from './AdminUserRoommateModal';

export function AdminUserDetailWorkspace() {
  const { userId = '' } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const detailQuery = useAdminUserDetail(userId);
  const mutations = useAdminUserMutations();

  const [actionMode, setActionMode] = useState<AdminUserActionMode | null>(null);
  const [selectedReport, setSelectedReport] = useState<AdminUserReportItem | null>(null);
  const [isRoommateOpen, setIsRoommateOpen] = useState(false);

  if (detailQuery.isLoading && !detailQuery.userRecord) {
    return <Loading message="Đang tải chi tiết tài khoản..." />;
  }

  if (detailQuery.isError && !detailQuery.userRecord) {
    return (
      <EmptyState
        title="Không thể tải thông tin tài khoản"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_USERS)}
      />
    );
  }

  const user = detailQuery.userRecord;
  if (!user) {
    return (
      <EmptyState
        title="Không tìm thấy tài khoản"
        description="Tài khoản không tồn tại hoặc mã tài khoản không hợp lệ."
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_USERS)}
      />
    );
  }

  const handleConfirmAction = async (input: AdminUserActionInput): Promise<boolean> => {
    try {
      await mutations.performUserAction(input);
      setActionMode(null);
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

      <AdminUserDetailView
        user={user}
        isRefreshing={detailQuery.isFetching}
        onBackToList={() => navigate(ROUTES.ADMIN_USERS)}
        onRefresh={() => {
          void detailQuery.refetch();
        }}
        onOpenAction={(mode) => setActionMode(mode)}
        onViewDocuments={() =>
          navigate(
            ROUTES.ADMIN_USER_DOCUMENTS.replace(':userId', encodeURIComponent(user.id)),
          )
        }
        onOpenReport={setSelectedReport}
        onOpenRoommateProfile={() => setIsRoommateOpen(true)}
      />

      <AdminUserActionModal
        isOpen={Boolean(actionMode)}
        user={user}
        mode={actionMode ?? 'warn'}
        isPending={mutations.isMutating}
        onClose={() => setActionMode(null)}
        onConfirm={handleConfirmAction}
      />

      <AdminUserReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />

      <AdminUserRoommateModal
        isOpen={isRoommateOpen}
        user={user}
        onClose={() => setIsRoommateOpen(false)}
      />
    </div>
  );
}
