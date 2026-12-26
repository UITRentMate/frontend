import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';

import { Badge, Button, EmptyState, Loading } from '@/components/ui';
import { useAdminAuditLogs } from '@/features/admin-api/hooks/useAdminApi';
import { ROUTES } from '@/routes/paths';

import {
  extractAdminErrorMessage,
  formatAdminDateTime,
  validateAuditDateRange,
} from '../utils/liveFormatters';
import {
  AdminAuditDiffModal,
  AdminPaginationBar,
  AdminStatusBanner,
} from './AdminLiveShared';

export function AdminAuditLogsWorkspace() {
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const dateRangeError = validateAuditDateRange(fromDate, toDate);

  const query = useAdminAuditLogs(
    {
      entityType: entityType.trim() || undefined,
      action: action.trim() || undefined,
      from: fromDate || undefined,
      to: toDate || undefined,
      page,
      limit: 20,
    },
    !dateRangeError,
  );

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Nhật ký kiểm toán hệ thống
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Truy vết bất biến mọi thao tác quản trị (oldData / newData).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={query.isFetching || Boolean(dateRangeError)}
          onClick={() => {
            void query.refetch();
          }}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          aria-label="Lọc entityType"
          maxLength={60}
          value={entityType}
          onChange={(event) => {
            setEntityType(event.target.value);
            setPage(1);
          }}
          placeholder="Entity type (vd: USER, ROOM)"
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs focus:border-brand-500 focus:outline-none"
        />
        <input
          type="text"
          aria-label="Lọc action"
          maxLength={60}
          value={action}
          onChange={(event) => {
            setAction(event.target.value);
            setPage(1);
          }}
          placeholder="Action (vd: USER_LOCKED)"
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs focus:border-brand-500 focus:outline-none"
        />
        <input
          type="date"
          aria-label="Từ ngày"
          value={fromDate}
          onChange={(event) => {
            setFromDate(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs focus:border-brand-500 focus:outline-none"
        />
        <input
          type="date"
          aria-label="Đến ngày"
          value={toDate}
          onChange={(event) => {
            setToDate(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs focus:border-brand-500 focus:outline-none"
        />
      </div>

      {dateRangeError ? (
        <AdminStatusBanner tone="error" message={dateRangeError} />
      ) : query.isLoading && !query.data ? (
        <Loading message="Đang tải nhật ký hệ thống..." />
      ) : query.isError && !query.data ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={extractAdminErrorMessage(
              query.error,
              'Không thể tải nhật ký kiểm toán. Vui lòng kiểm tra bộ lọc và thử lại.',
            )}
          />
          <EmptyState
            title="Không thể tải nhật ký kiểm toán"
            description="Hãy điều chỉnh bộ lọc phía trên hoặc nhấn thử lại."
            actionLabel="Thử lại"
            onAction={() => {
              void query.refetch();
            }}
          />
        </div>
      ) : (
        <>
          {query.isError && (
            <AdminStatusBanner
              tone="error"
              message={extractAdminErrorMessage(query.error, 'Không thể làm mới nhật ký kiểm toán.')}
            />
          )}

          {items.length === 0 ? (
            <EmptyState
              title="Chưa có bản ghi nhật ký phù hợp"
              description="Thử xóa bộ lọc hoặc làm mới dữ liệu."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Thời gian</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Người thực hiện</th>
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
                      <td className="px-4 py-3">
                        {log.actor ? (
                          <Link
                            to={ROUTES.ADMIN_AUDIT_ACTOR_DETAIL.replace(
                              ':actorId',
                              encodeURIComponent(log.actor.id),
                            )}
                            className="font-semibold text-brand-600 hover:underline"
                          >
                            {log.actor.fullName}
                          </Link>
                        ) : (
                          <span className="text-text-muted">Hệ thống</span>
                        )}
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
          )}

          <AdminPaginationBar
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            isFetching={query.isFetching}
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
