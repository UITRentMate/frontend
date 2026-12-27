import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  History,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';

import { Button, EmptyState, UserAvatar } from '@/components/ui';

import {
  ADMIN_AUDIT_CATEGORY_OPTIONS,
  ADMIN_TABLE_PAGE_SIZE_OPTIONS,
} from '../constants';
import type {
  AdminAuditActorRoleLabel,
  AdminAuditCategory,
  AdminAuditLogsViewProps,
} from '../types';

const ROLE_BADGE_CLASS: Record<AdminAuditActorRoleLabel, string> = {
  'Chủ trọ': 'border-brand-200 bg-brand-50 text-brand-700',
  'Người thuê': 'border-success-border bg-success-soft text-secondary-700',
  'Quản trị viên': 'border-info-border bg-info-soft text-sky-700',
  'Hệ thống': 'border-border-subtle bg-slate-100 text-text-secondary',
};

export function AdminAuditLogsView({
  logs,
  paginatedLogs,
  filters,
  currentPage,
  totalPages,
  pageSize,
  isRefreshing,
  onChangeFilters,
  onResetFilters,
  onChangePage,
  onChangePageSize,
  onRefresh,
  onExportCsv,
  onOpenDetail,
  onViewActor,
  onOpenTarget,
}: AdminAuditLogsViewProps) {
  const startIndex = logs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(logs.length, startIndex + paginatedLogs.length - 1);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight text-text-primary">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <History className="h-5 w-5" />
            </span>
            Nhật ký hệ thống
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Tra cứu lịch sử thao tác và đối chiếu thay đổi dữ liệu bất biến trên RentMate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="gap-1.5 bg-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onExportCsv}
            disabled={logs.length === 0}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất CSV
          </Button>
        </div>
      </header>

      {/* Filters Card */}
      <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-xs">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div>
            <label htmlFor="audit-from-date" className="mb-1 block text-[10px] font-bold uppercase text-text-muted">
              Từ ngày
            </label>
            <input
              id="audit-from-date"
              type="date"
              value={filters.fromDate}
              onChange={(event) => onChangeFilters({ fromDate: event.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-medium text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <div>
            <label htmlFor="audit-to-date" className="mb-1 block text-[10px] font-bold uppercase text-text-muted">
              Đến ngày
            </label>
            <input
              id="audit-to-date"
              type="date"
              value={filters.toDate}
              onChange={(event) => onChangeFilters({ toDate: event.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-medium text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <div>
            <label htmlFor="audit-category" className="mb-1 block text-[10px] font-bold uppercase text-text-muted">
              Loại thao tác
            </label>
            <select
              id="audit-category"
              value={filters.category}
              onChange={(event) =>
                onChangeFilters({
                  category: event.target.value as 'all' | AdminAuditCategory,
                })
              }
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            >
              {ADMIN_AUDIT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="audit-actor" className="mb-1 block text-[10px] font-bold uppercase text-text-muted">
              Tài khoản thực hiện
            </label>
            <input
              id="audit-actor"
              type="search"
              value={filters.actorQuery}
              onChange={(event) => onChangeFilters({ actorQuery: event.target.value })}
              placeholder="Tên hoặc mã TK..."
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <div>
            <label htmlFor="audit-target" className="mb-1 block text-[10px] font-bold uppercase text-text-muted">
              Mã đối tượng liên quan
            </label>
            <input
              id="audit-target"
              type="search"
              value={filters.targetQuery}
              onChange={(event) => onChangeFilters({ targetQuery: event.target.value })}
              placeholder="VD: #HD-2026-045"
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>
        </div>

        {filters.fromDate && filters.toDate && filters.fromDate > filters.toDate && (
          <p role="alert" className="mt-2.5 text-[11px] font-medium text-danger">
            Ngày bắt đầu không được lớn hơn ngày kết thúc.
          </p>
        )}

        <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => onChangeFilters({ search: event.target.value })}
              placeholder="Tìm theo mã sự kiện, hành động hoặc IP..."
              aria-label="Tìm kiếm nhanh nhật ký"
              className="w-full rounded-xl border border-border-subtle bg-canvas/50 py-1.5 pl-8 pr-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 self-start rounded-xl px-2.5 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:bg-canvas hover:text-brand-600 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      </section>

      {/* Logs Table */}
      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-soft-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="font-heading text-sm font-bold text-text-primary">
              Danh sách nhật ký bất biến
            </h2>
            <p className="text-[11px] text-text-muted">
              Dữ liệu thời gian chuẩn UTC+7, phục vụ đối soát sự cố & tranh chấp.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            {logs.length} bản ghi đối soát
          </span>
        </div>

        {paginatedLogs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Không tìm thấy bản ghi nhật ký phù hợp"
              description="Thử mở rộng khoảng ngày hoặc xóa bớt bộ lọc tìm kiếm."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-canvas/55 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Thời gian (GMT+7)</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Tài khoản thực hiện</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Vai trò</th>
                  <th scope="col" className="px-4 py-3.5">Hành động nghiệp vụ</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Đối tượng liên quan</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Địa chỉ IP</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedLogs.map((log) => (
                  <tr key={log.id} className="transition-colors hover:bg-canvas/45">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-semibold tabular-nums text-text-primary">
                        {log.dateLabel}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-text-muted">
                        {log.timeLabel}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={log.actorName}
                          sizeClassName="h-8 w-8 text-[10px] shrink-0"
                        />
                        <div>
                          <button
                            type="button"
                            onClick={() => onViewActor(log.actorId)}
                            className="font-semibold text-text-primary transition-colors hover:text-brand-600 hover:underline"
                          >
                            {log.actorName}
                          </button>
                          <p className="font-mono text-[11px] text-text-muted">
                            {log.actorCode}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ROLE_BADGE_CLASS[log.actorRole]}`}
                      >
                        {log.actorRole}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 max-w-[290px]">
                      <p className="font-semibold text-text-primary">{log.actionTitle}</p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-text-muted">
                        {log.actionDescription}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {log.targetRouteId ? (
                        <button
                          type="button"
                          onClick={() => onOpenTarget(log)}
                          className="inline-flex items-center gap-1 font-mono text-xs font-bold text-brand-700 hover:underline"
                        >
                          {log.targetCode}
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-text-primary">
                          {log.targetCode}
                        </span>
                      )}
                      <p className="mt-0.5 text-[11px] text-text-muted">{log.targetMeta}</p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="rounded-md border border-border-subtle bg-canvas/60 px-2 py-0.5 font-mono text-[11px] text-text-secondary">
                        {log.ipAddress}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => onOpenDetail(log)}
                        className="gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Xem chi tiết
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {logs.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">
              Hiển thị{' '}
              <strong className="font-semibold text-text-primary">
                {startIndex} – {endIndex}
              </strong>{' '}
              trong tổng số{' '}
              <strong className="font-semibold text-text-primary">{logs.length}</strong>{' '}
              bản ghi
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-text-muted">
                <span>Hiển thị:</span>
                <select
                  value={pageSize}
                  onChange={(event) => onChangePageSize(Number(event.target.value))}
                  aria-label="Số bản ghi mỗi trang"
                  className="rounded-lg border border-border-subtle bg-white px-2 py-1 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                >
                  {ADMIN_TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size} / trang
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1.5" aria-label="Phân trang nhật ký">
                <button
                  type="button"
                  onClick={() => onChangePage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Trang trước"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => onChangePage(page)}
                    aria-current={page === currentPage ? 'page' : undefined}
                    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums ${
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
