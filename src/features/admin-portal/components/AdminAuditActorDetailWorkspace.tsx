import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useAdminAuditLogs,
  useAdminOperationsUserDetail,
} from '@/features/admin-api/hooks/useAdminApi';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

import {
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminRoleLabel,
} from '../utils/liveFormatters';
import {
  AdminAuditDiffModal,
  AdminPaginationBar,
  AdminStatusBanner,
} from './AdminLiveShared';

export function AdminAuditActorDetailWorkspace() {
  const { actorId = '' } = useParams<{ actorId: string }>();
  const navigate = useNavigate();
  const [paginationState, setPaginationState] = useState<{ actorId: string; page: number }>({
    actorId,
    page: 1,
  });
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const page = paginationState.actorId === actorId ? paginationState.page : 1;

  const setPage = (nextPage: number | ((prev: number) => number)) => {
    setPaginationState((prev) => {
      const currentPage = prev.actorId === actorId ? prev.page : 1;
      const resolvedPage = typeof nextPage === 'function' ? nextPage(currentPage) : nextPage;
      return { actorId, page: resolvedPage };
    });
  };

  useEffect(() => {
    setSelectedLogId(null);
  }, [actorId]);

  const isValidActorId = isValidUuid(actorId.trim());
  const userQuery = useAdminOperationsUserDetail(actorId);
  const logsQuery = useAdminAuditLogs(
    { actorId, page, limit: 20 },
    isValidActorId,
  );

  if (!isValidActorId) {
    return (
      <EmptyState
        title="Không thể tải nhật ký hoạt động"
        description="Mã người dùng không đúng định dạng UUID."
        actionLabel="Quay lại nhật ký"
        onAction={() => navigate(ROUTES.ADMIN_AUDIT_LOGS)}
      />
    );
  }

  if (userQuery.isLoading && logsQuery.isLoading) {
    return <Loading message="Đang tải nhật ký theo người thực hiện..." />;
  }

  if (userQuery.isError && logsQuery.isError) {
    return (
      <EmptyState
        title="Không thể tải nhật ký hoạt động"
        description={extractAdminErrorMessage(
          logsQuery.error,
          'Mã người dùng không hợp lệ hoặc không có dữ liệu.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void userQuery.refetch();
          void logsQuery.refetch();
        }}
      />
    );
  }

  const actor = userQuery.data?.user;
  const items = logsQuery.data?.items ?? [];
  const pagination = logsQuery.data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Link
          to={ROUTES.ADMIN_AUDIT_LOGS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại nhật ký hệ thống
        </Link>

        {actor ? (
          <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs">
            <UserAvatar name={actor.fullName} sizeClassName="h-11 w-11 text-sm" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-xl font-bold text-text-primary">
                  {actor.fullName}
                </h1>
                <Badge variant="info">{getAdminRoleLabel(actor.role)}</Badge>
              </div>
              <p className="text-xs text-text-muted">{actor.email}</p>
            </div>
          </div>
        ) : userQuery.isError ? (
          <AdminStatusBanner
            tone="warning"
            message={extractAdminErrorMessage(
              userQuery.error,
              'Không thể tải thông tin người thực hiện.',
            )}
          />
        ) : null}
      </div>

      {logsQuery.isLoading && !logsQuery.data ? (
        <Loading message="Đang tải nhật ký thao tác..." />
      ) : logsQuery.isError ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={extractAdminErrorMessage(
              logsQuery.error,
              'Không thể tải danh sách nhật ký kiểm toán.',
            )}
          />
          <EmptyState
            title="Không thể tải nhật ký hoạt động"
            description="Đã xảy ra lỗi khi truy vấn dữ liệu nhật ký cho người dùng này."
            actionLabel="Thử lại"
            onAction={() => {
              void logsQuery.refetch();
            }}
          />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Chưa có thao tác nào được ghi nhận"
          description="Người dùng này chưa phát sinh bản ghi nhật ký kiểm toán nào."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Thời gian</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Hành động</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Đối tượng</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-canvas/40">
                    <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                      {formatAdminDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge variant="info">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-text-secondary">
                      {log.entityType} • {log.entityId.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedLogId(log.id)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        JSON Diff
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPaginationBar
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            isFetching={logsQuery.isFetching}
            onChangePage={setPage}
          />
        </>
      )}

      <AdminAuditDiffModal
        logId={selectedLogId}
        onClose={() => setSelectedLogId(null)}
      />
    </div>
  );
}
