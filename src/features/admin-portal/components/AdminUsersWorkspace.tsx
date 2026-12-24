import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminUserMutations, useAdminUsersList } from '../hooks/useAdminUsers';
import type {
  AdminUserActionInput,
  AdminUserActionMode,
  AdminUserRecord,
} from '../types';
import { buildAdminUsersCsv } from '../utils/userHelpers';
import { AdminUserActionModal } from './AdminUserActionModal';
import { AdminUsersView } from './AdminUsersView';

export function AdminUsersWorkspace() {
  const navigate = useNavigate();
  const list = useAdminUsersList();
  const mutations = useAdminUserMutations();

  const [actionTarget, setActionTarget] = useState<{
    user: AdminUserRecord;
    mode: AdminUserActionMode;
  } | null>(null);

  if (list.isLoading && list.users.length === 0) {
    return <Loading message="Đang tải danh sách tài khoản..." />;
  }

  if (list.isError && list.users.length === 0) {
    return (
      <EmptyState
        title="Không thể tải danh sách tài khoản"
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
    const csv = buildAdminUsersCsv(list.filteredUsers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rentmate-users.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleConfirmAction = async (input: AdminUserActionInput): Promise<boolean> => {
    try {
      await mutations.performUserAction(input);
      setActionTarget(null);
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

      <AdminUsersView
        users={list.filteredUsers}
        paginatedUsers={list.paginatedUsers}
        stats={list.stats}
        roleFilter={list.roleFilter}
        statusFilter={list.statusFilter}
        searchQuery={list.searchQuery}
        currentPage={list.currentPage}
        totalPages={list.totalPages}
        pageSize={list.pageSize}
        isRefreshing={list.isFetching}
        onChangeRole={list.setRoleFilter}
        onChangeStatus={list.setStatusFilter}
        onChangeSearch={list.setSearchQuery}
        onResetFilters={list.resetFilters}
        onChangePage={list.setCurrentPage}
        onRefresh={() => {
          void list.refetch();
        }}
        onExportCsv={handleExportCsv}
        onSelectUser={(userId) =>
          navigate(ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(userId)))
        }
        onOpenAction={(user, mode) => setActionTarget({ user, mode })}
      />

      <AdminUserActionModal
        isOpen={Boolean(actionTarget)}
        user={actionTarget?.user ?? null}
        mode={actionTarget?.mode ?? 'warn'}
        isPending={mutations.isMutating}
        onClose={() => setActionTarget(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
