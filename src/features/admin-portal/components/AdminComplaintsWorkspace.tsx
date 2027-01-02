import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw, Search } from 'lucide-react';

import { Badge, Button, EmptyState, Loading } from '@/components/ui';
import { useManagedComplaintsList } from '@/features/complaints-management/hooks/useComplaintsManagement';
import type { ManagedComplaintStatus } from '@/features/complaints-management/types';
import { ROUTES } from '@/routes/paths';

import {
  DANGER_BADGE_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminComplaintReasonLabel,
  getAdminComplaintStatusLabel,
  getAdminRoleLabel,
} from '../utils/liveFormatters';
import { AdminPaginationBar, AdminStatusBanner } from './AdminLiveShared';

const STATUS_TABS: ReadonlyArray<{
  value: 'ALL' | ManagedComplaintStatus;
  label: string;
}> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'SUBMITTED', label: 'Mới gửi' },
  { value: 'INVESTIGATING', label: 'Đang thụ lý' },
  { value: 'NEED_MORE_INFO', label: 'Cần bổ sung' },
  { value: 'RESOLVED', label: 'Đã giải quyết' },
  { value: 'REJECTED', label: 'Đã từ chối' },
];

export function AdminComplaintsWorkspace() {
  const [statusTab, setStatusTab] = useState<'ALL' | ManagedComplaintStatus>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const query = useManagedComplaintsList({
    status: statusTab === 'ALL' ? undefined : statusTab,
    keyword,
    page,
    limit: 20,
  });

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setKeyword(trimmed.length > 0 ? trimmed : undefined);
    setPage(1);
  };

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const totalPages = query.data?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Khiếu nại & Tranh chấp
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Thụ lý, yêu cầu bổ sung bằng chứng và kết luận khiếu nại (ẩn PII mặc định).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={query.isFetching}
          onClick={() => {
            void query.refetch();
          }}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusTab(tab.value);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusTab === tab.value
                  ? 'bg-brand-500 text-white'
                  : 'text-text-secondary hover:bg-canvas'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex min-w-[220px] items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              maxLength={100}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm tiêu đề hoặc nội dung..."
              className="h-9 w-full rounded-xl border border-border-subtle bg-white pl-9 pr-3 text-xs focus:border-brand-500 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Tìm
          </Button>
        </form>
      </div>

      {query.isLoading && !query.data ? (
        <Loading message="Đang tải danh sách khiếu nại & tranh chấp..." />
      ) : query.isError && !query.data ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={extractAdminErrorMessage(query.error, 'Không thể tải danh sách khiếu nại.')}
          />
          <EmptyState
            title="Không thể tải danh sách khiếu nại"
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
              message={extractAdminErrorMessage(query.error, 'Không thể làm mới danh sách khiếu nại.')}
            />
          )}

          {items.length === 0 ? (
            <EmptyState
              title="Không có khiếu nại phù hợp"
              description="Thử chuyển tab trạng thái hoặc thay đổi từ khóa tìm kiếm."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Tiêu đề / Lý do</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Người gửi</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Đối tượng</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Cập nhật</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-canvas/40">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-text-primary">{item.subject}</p>
                        <p className="text-[11px] text-text-muted">
                          #{item.id.slice(0, 8).toUpperCase()} • {getAdminComplaintReasonLabel(item.reason)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-text-primary">{item.reporter.fullName}</p>
                        <p className="text-[11px] text-text-muted">
                          {getAdminRoleLabel(item.reporter.role)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {item.targetRoom
                          ? `Phòng ${item.targetRoom.roomCode} (${item.targetRoom.property.name})`
                          : item.targetUser
                            ? `${item.targetUser.fullName} (${getAdminRoleLabel(item.targetUser.role)})`
                            : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge
                          variant={
                            item.status === 'RESOLVED'
                              ? 'success'
                              : item.status === 'NEED_MORE_INFO'
                                ? 'warning'
                                : 'info'
                          }
                          className={item.status === 'REJECTED' ? DANGER_BADGE_CLASS : ''}
                        >
                          {getAdminComplaintStatusLabel(item.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                        {formatAdminDateTime(item.updatedAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <Link
                          to={ROUTES.ADMIN_COMPLAINT_DETAIL.replace(
                            ':complaintId',
                            encodeURIComponent(item.id),
                          )}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Xử lý
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <AdminPaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            isFetching={query.isFetching}
            onChangePage={setPage}
          />
        </>
      )}
    </div>
  );
}
