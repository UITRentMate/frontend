import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Eye, Lock, RefreshCw, Search, Unlock } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useAdminOperationsUsers,
  useLockAdminUser,
  useUnlockAdminUser,
  useWarnAdminUser,
} from '@/features/admin-api/hooks/useAdminApi';
import type {
  AdminApiAccountStatus,
  AdminApiUserRole,
  AdminUserSummaryDTO,
} from '@/features/admin-api/types';
import { ROUTES } from '@/routes/paths';

import type { AdminReasonModalKind } from '../types';
import {
  DANGER_BADGE_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminAccountStatusLabel,
  getAdminRoleLabel,
  NEUTRAL_BADGE_CLASS,
} from '../utils/liveFormatters';
import {
  AdminPaginationBar,
  AdminReasonDialog,
  AdminStatusBanner,
} from './AdminLiveShared';

export function AdminUsersWorkspace() {
  const [roleFilter, setRoleFilter] = useState<'ALL' | AdminApiUserRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminApiAccountStatus>('ALL');
  const [badDebtOnly, setBadDebtOnly] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const [modalState, setModalState] = useState<{
    kind: AdminReasonModalKind;
    user: AdminUserSummaryDTO;
  } | null>(null);
  const [modalError, setModalError] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  const query = useAdminOperationsUsers({
    role: roleFilter === 'ALL' ? undefined : roleFilter,
    accountStatus: statusFilter === 'ALL' ? undefined : statusFilter,
    hasBadDebt: badDebtOnly ? 'true' : undefined,
    keyword,
    page,
    limit: 20,
  });

  const lockMutation = useLockAdminUser();
  const unlockMutation = useUnlockAdminUser();
  const warnMutation = useWarnAdminUser();
  const isMutating =
    lockMutation.isPending || unlockMutation.isPending || warnMutation.isPending;

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setKeyword(trimmed.length > 0 ? trimmed : undefined);
    setPage(1);
  };

  const handleSubmitModal = async (value: string) => {
    if (!modalState) return;
    setModalError('');
    setFeedback(null);
    try {
      if (modalState.kind === 'lock-user') {
        await lockMutation.mutateAsync({
          targetUserId: modalState.user.id,
          payload: { reason: value },
        });
        setFeedback({ tone: 'success', message: `Đã khóa tài khoản ${modalState.user.fullName}.` });
      } else if (modalState.kind === 'unlock-user') {
        await unlockMutation.mutateAsync({
          targetUserId: modalState.user.id,
          payload: value ? { reason: value } : undefined,
        });
        setFeedback({ tone: 'success', message: `Đã mở khóa tài khoản ${modalState.user.fullName}.` });
      } else if (modalState.kind === 'warn-user') {
        await warnMutation.mutateAsync({
          targetUserId: modalState.user.id,
          payload: { message: value },
        });
        setFeedback({ tone: 'success', message: `Đã gửi cảnh báo tới ${modalState.user.fullName}.` });
      }
      setModalState(null);
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Thao tác thất bại.'));
    }
  };

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Quản lý tài khoản người dùng
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Tra cứu, cảnh cáo, khóa hoặc mở khóa tài khoản Tenant & Landlord.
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

      {feedback && (
        <AdminStatusBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs">
        <form onSubmit={handleSearch} className="flex min-w-[240px] flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              maxLength={200}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm tên, email hoặc số điện thoại..."
              className="h-9 w-full rounded-xl border border-border-subtle bg-white pl-9 pr-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Tìm
          </Button>
        </form>

        <select
          aria-label="Lọc vai trò"
          value={roleFilter}
          onChange={(event) => {
            setRoleFilter(event.target.value as 'ALL' | AdminApiUserRole);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="TENANT">Người thuê</option>
          <option value="LANDLORD">Chủ trọ</option>
          <option value="ADMIN">Quản trị viên</option>
        </select>

        <select
          aria-label="Lọc trạng thái"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as 'ALL' | AdminApiAccountStatus);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Hoạt động</option>
          <option value="LOCKED">Đã khóa</option>
          <option value="INACTIVE">Ngừng hoạt động</option>
        </select>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={badDebtOnly}
            onChange={(event) => {
              setBadDebtOnly(event.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 rounded border-border-subtle text-brand-500 focus:ring-brand-500"
          />
          <span>Chỉ nợ xấu</span>
        </label>
      </div>

      {query.isLoading && !query.data ? (
        <Loading message="Đang tải danh sách tài khoản người dùng..." />
      ) : query.isError && !query.data ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={extractAdminErrorMessage(query.error, 'Không thể tải danh sách người dùng.')}
          />
          <EmptyState
            title="Không thể tải danh sách người dùng"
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
              message={extractAdminErrorMessage(query.error, 'Không thể làm mới danh sách người dùng.')}
            />
          )}

          {items.length === 0 ? (
            <EmptyState
              title="Không tìm thấy tài khoản phù hợp"
              description="Thử thay đổi bộ lọc vai trò, trạng thái hoặc từ khóa tìm kiếm."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Người dùng</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Số điện thoại</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Vai trò</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Ngày tạo</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-canvas/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={item.fullName} sizeClassName="h-8 w-8 text-xs" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-text-primary">{item.fullName}</p>
                            <p className="truncate text-[11px] text-text-muted">{item.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-text-secondary">{item.phone}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="info">{getAdminRoleLabel(item.role)}</Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant={item.accountStatus === 'ACTIVE' ? 'success' : 'info'}
                            className={
                              item.accountStatus === 'LOCKED'
                                ? DANGER_BADGE_CLASS
                                : item.accountStatus === 'INACTIVE'
                                  ? NEUTRAL_BADGE_CLASS
                                  : ''
                            }
                          >
                            {getAdminAccountStatusLabel(item.accountStatus)}
                          </Badge>
                          {item.hasBadDebt && <Badge variant="warning">Nợ xấu</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                        {formatAdminDateTime(item.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(item.id))}
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-canvas"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Chi tiết
                          </Link>
                          {item.role !== 'ADMIN' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setModalError('');
                                  setModalState({ kind: 'warn-user', user: item });
                                }}
                                title="Gửi cảnh báo"
                                aria-label={`Gửi cảnh báo cho ${item.fullName}`}
                                className="rounded-lg border border-warning-border bg-warning-soft p-1.5 text-warning-text hover:brightness-95"
                              >
                                <AlertTriangle className="h-3.5 w-3.5" />
                              </button>
                              {item.accountStatus === 'LOCKED' ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setModalError('');
                                    setModalState({ kind: 'unlock-user', user: item });
                                  }}
                                  title="Mở khóa tài khoản"
                                  aria-label={`Mở khóa ${item.fullName}`}
                                  className="rounded-lg border border-success-border bg-success-soft p-1.5 text-secondary-700 hover:brightness-95"
                                >
                                  <Unlock className="h-3.5 w-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setModalError('');
                                    setModalState({ kind: 'lock-user', user: item });
                                  }}
                                  title="Khóa tài khoản"
                                  aria-label={`Khóa ${item.fullName}`}
                                  className="rounded-lg border border-danger-border bg-danger-soft p-1.5 text-danger hover:brightness-95"
                                >
                                  <Lock className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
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

      {modalState && (
        <AdminReasonDialog
          key={`${modalState.kind}-${modalState.user.id}`}
          isOpen
          kind={modalState.kind}
          targetLabel={`${modalState.user.fullName} (${modalState.user.email})`}
          isPending={isMutating}
          errorMessage={modalError}
          onClose={() => {
            setModalState(null);
            setModalError('');
          }}
          onSubmit={handleSubmitModal}
        />
      )}
    </div>
  );
}
