import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  Unlock,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';

import { Button, EmptyState, UserAvatar } from '@/components/ui';

import {
  ADMIN_USER_ROLE_TABS,
  ADMIN_USER_STATUS_META,
  ADMIN_USER_STATUS_OPTIONS,
} from '../constants';
import type { AdminUserStatusFilter, AdminUsersViewProps } from '../types';
import { formatNumberVi } from '../utils/helpers';
import { getUserRoleLabel, isUserLocked } from '../utils/userHelpers';

export function AdminUsersView({
  users,
  paginatedUsers,
  stats,
  roleFilter,
  statusFilter,
  searchQuery,
  currentPage,
  totalPages,
  pageSize,
  isRefreshing,
  onChangeRole,
  onChangeStatus,
  onChangeSearch,
  onResetFilters,
  onChangePage,
  onRefresh,
  onExportCsv,
  onSelectUser,
  onOpenAction,
}: AdminUsersViewProps) {
  const startIndex = users.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(users.length, startIndex + paginatedUsers.length - 1);

  const getRoleTabCount = (id: typeof roleFilter): number => {
    if (id === 'tenant') return stats.tenantUsers;
    if (id === 'landlord') return stats.landlordUsers;
    return stats.totalUsers;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text-primary">
            Quản lý tài khoản
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Theo dõi trạng thái hoạt động, báo cáo vi phạm và quyền truy cập người dùng RentMate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportCsv}
            disabled={users.length === 0}
            className="gap-1.5 bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </header>

      {/* Minimal KPI Row */}
      <section className="grid gap-4 md:grid-cols-3" aria-label="Tổng quan tài khoản">
        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Tổng người dùng</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.totalUsers)}
            </span>
            {stats.reportedUsers > 0 && (
              <span className="rounded-full border border-warning-border bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text">
                {stats.reportedUsers} bị báo cáo
              </span>
            )}
          </div>
          <p className="mt-2.5 text-xs text-text-muted">
            {formatNumberVi(stats.tenantUsers)} người thuê •{' '}
            {formatNumberVi(stats.landlordUsers)} chủ trọ
          </p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Đang hoạt động</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-success-soft text-secondary-600">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.activeUsers)}
            </span>
            <span className="rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-secondary-700">
              {stats.activePercent}%
            </span>
          </div>
          <p className="mt-2.5 text-xs text-text-muted">
            Tài khoản duy trì tương tác ổn định
          </p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Đang bị khóa</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <UserX className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-danger">
              {formatNumberVi(stats.lockedUsers)}
            </span>
            <span className="rounded-full border border-danger-border bg-danger-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-danger">
              {stats.lockedPercent}% tổng số
            </span>
          </div>
          <p className="mt-2.5 text-xs text-text-muted">
            Gồm <strong className="font-semibold text-text-primary">{stats.tempLockedUsers}</strong>{' '}
            tạm khóa •{' '}
            <strong className="font-semibold text-danger">{stats.permanentlyLockedUsers}</strong>{' '}
            khóa vĩnh viễn
          </p>
        </article>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-3.5 shadow-soft-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onChangeSearch(event.target.value)}
            placeholder="Tìm họ tên, SĐT hoặc email..."
            aria-label="Tìm kiếm tài khoản người dùng"
            className="w-full rounded-xl border border-border-subtle bg-canvas/50 py-2 pl-9 pr-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center rounded-xl bg-canvas/80 p-1"
            role="tablist"
            aria-label="Lọc theo vai trò"
          >
            {ADMIN_USER_ROLE_TABS.map((tab) => {
              const isActive = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeRole(tab.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-soft-xs'
                      : 'text-text-secondary hover:text-brand-600'
                  }`}
                >
                  {tab.label} ({getRoleTabCount(tab.id)})
                </button>
              );
            })}
          </div>

          <select
            value={statusFilter}
            onChange={(event) => onChangeStatus(event.target.value as AdminUserStatusFilter)}
            aria-label="Lọc theo trạng thái tài khoản"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            {ADMIN_USER_STATUS_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-text-secondary transition-colors hover:bg-canvas hover:text-brand-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại
          </button>
        </div>
      </section>

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-soft-sm">
        {paginatedUsers.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Không tìm thấy tài khoản phù hợp"
              description="Thử thay đổi từ khóa tìm kiếm, vai trò hoặc trạng thái để xem kết quả khác."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-canvas/55 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th scope="col" className="px-5 py-3.5">Người dùng</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Số điện thoại</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Vai trò</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Ngày đăng ký</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Trạng thái</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedUsers.map((user) => {
                  const statusMeta = ADMIN_USER_STATUS_META[user.status];
                  const locked = isUserLocked(user.status);
                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-canvas/45"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={user.fullName} sizeClassName="h-9 w-9 text-xs shrink-0" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onSelectUser(user.id)}
                                className="font-heading text-sm font-semibold text-text-primary transition-colors hover:text-brand-600"
                              >
                                {user.fullName}
                              </button>
                              {user.isReported && (
                                <span className="whitespace-nowrap rounded-md border border-danger-border bg-danger-soft px-1.5 py-0.5 text-[10px] font-semibold text-danger">
                                  Bị báo cáo
                                </span>
                              )}
                            </div>
                            <p className="truncate text-[11px] text-text-muted">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-medium tabular-nums text-text-secondary whitespace-nowrap">
                        {user.phone}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            user.role === 'landlord'
                              ? 'border-brand-200 bg-brand-50 text-brand-700'
                              : 'border-border-subtle bg-slate-50 text-text-secondary'
                          }`}
                        >
                          {getUserRoleLabel(user.role)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 tabular-nums text-text-secondary whitespace-nowrap">
                        {user.registeredAtLabel}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectUser(user.id)}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-600 transition-colors hover:border-brand-300 hover:bg-brand-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Chi tiết
                          </button>

                          {locked ? (
                            <button
                              type="button"
                              onClick={() => onOpenAction(user, 'unlock')}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-success-border bg-success-soft px-2.5 py-1.5 text-[11px] font-semibold text-secondary-700 transition-colors hover:bg-secondary-100"
                            >
                              <Unlock className="h-3.5 w-3.5" />
                              Mở khóa
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenAction(user, 'warn')}
                                title="Gửi cảnh cáo nhắc nhở"
                                aria-label={`Gửi cảnh cáo tới ${user.fullName}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:border-warning-border hover:bg-warning-soft hover:text-warning-text"
                              >
                                <Bell className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenAction(user, 'lock')}
                                title="Khóa tài khoản"
                                aria-label={`Khóa tài khoản ${user.fullName}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                              >
                                <Lock className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {users.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">
              Hiển thị{' '}
              <strong className="font-semibold text-text-primary">
                {startIndex} – {endIndex}
              </strong>{' '}
              trên tổng số{' '}
              <strong className="font-semibold text-text-primary">{users.length}</strong>{' '}
              tài khoản
            </p>

            <div className="flex items-center gap-1.5" aria-label="Phân trang danh sách">
              <button
                type="button"
                onClick={() => onChangePage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Trang trước"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => onChangePage(page)}
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                    page === currentPage
                      ? 'bg-brand-500 text-white'
                      : 'border border-border-subtle bg-white text-text-secondary hover:bg-canvas'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onChangePage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Trang sau"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
