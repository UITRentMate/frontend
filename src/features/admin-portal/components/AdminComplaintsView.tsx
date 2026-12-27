import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  SearchCheck,
} from 'lucide-react';

import { Button, EmptyState, UserAvatar } from '@/components/ui';

import {
  ADMIN_COMPLAINT_STATUS_META,
  ADMIN_COMPLAINT_TARGET_META,
  ADMIN_TABLE_PAGE_SIZE_OPTIONS,
} from '../constants';
import type {
  AdminComplaintStatus,
  AdminComplaintTargetType,
  AdminComplaintsViewProps,
} from '../types';
import { formatNumberVi } from '../utils/helpers';

export function AdminComplaintsView({
  complaints,
  paginatedComplaints,
  stats,
  reasonOptions,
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
  onSelectComplaint,
}: AdminComplaintsViewProps) {
  const startIndex = complaints.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(complaints.length, startIndex + paginatedComplaints.length - 1);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight text-text-primary">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Scale className="h-5 w-5" />
            </span>
            Quản lý khiếu nại & tranh chấp
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Theo dõi, xác minh bằng chứng và giải quyết các khiếu nại phát sinh trên RentMate.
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
            disabled={complaints.length === 0}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất CSV
          </Button>
        </div>
      </header>

      {/* 4 Minimal KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Thống kê khiếu nại">
        <article className="rounded-2xl border border-border-subtle border-b-2 border-b-warning bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-text-muted">
              <Clock3 className="h-4 w-4 text-warning" />
              Chờ xử lý
            </span>
            <span className="rounded-full border border-warning-border bg-warning-soft px-2 py-0.5 text-[10px] font-semibold text-warning-text">
              Cần tiếp nhận
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.pending)}
            </span>
            {stats.urgentPending > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warning-text">
                <AlertTriangle className="h-3 w-3" />
                {stats.urgentPending} ca khẩn cấp
              </span>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-border-subtle border-b-2 border-b-info bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-text-muted">
              <SearchCheck className="h-4 w-4 text-info" />
              Đang xử lý
            </span>
            <span className="rounded-full border border-info-border bg-info-soft px-2 py-0.5 text-[10px] font-semibold text-sky-700">
              Đang đối soát
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.inReview)}
            </span>
            <span className="text-[11px] font-medium text-text-muted">Hồ sơ đang thụ lý</span>
          </div>
        </article>

        <article className="rounded-2xl border border-border-subtle border-b-2 border-b-secondary-500 bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-text-muted">
              <CheckCircle2 className="h-4 w-4 text-secondary-500" />
              Đã giải quyết
            </span>
            <span className="rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
              Đã hoàn tất
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.resolved)}
            </span>
            <span className="text-[11px] font-semibold tabular-nums text-secondary-700">
              {stats.resolvedPercent}% đã chốt
            </span>
          </div>
        </article>

        <article className="rounded-2xl border border-border-subtle border-b-2 border-b-slate-300 bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-text-muted">
              <Ban className="h-4 w-4 text-text-muted" />
              Bị từ chối
            </span>
            <span className="rounded-full border border-border-subtle bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
              Không đủ căn cứ
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.rejected)}
            </span>
            <span className="text-[11px] font-medium text-text-muted">Hồ sơ đã bác bỏ</span>
          </div>
        </article>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-3.5 shadow-soft-xs lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChangeFilters({ search: event.target.value })}
            placeholder="Tìm mã khiếu nại, người gửi hoặc đối tượng..."
            aria-label="Tìm kiếm khiếu nại"
            className="w-full rounded-xl border border-border-subtle bg-canvas/50 py-2 pl-9 pr-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filters.status}
            onChange={(event) =>
              onChangeFilters({
                status: event.target.value as 'all' | AdminComplaintStatus,
              })
            }
            aria-label="Lọc theo trạng thái khiếu nại"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="in_review">Đang xử lý</option>
            <option value="resolved">Đã giải quyết</option>
            <option value="rejected">Bị từ chối</option>
          </select>

          <select
            value={filters.targetType}
            onChange={(event) =>
              onChangeFilters({
                targetType: event.target.value as 'all' | AdminComplaintTargetType,
              })
            }
            aria-label="Lọc theo loại đối tượng"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="all">Tất cả đối tượng</option>
            <option value="landlord">Chủ trọ</option>
            <option value="listing">Tin đăng</option>
            <option value="tenant">Người thuê</option>
          </select>

          <select
            value={filters.reason}
            onChange={(event) => onChangeFilters({ reason: event.target.value })}
            aria-label="Lọc theo lý do khiếu nại"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="all">Tất cả lý do</option>
            {reasonOptions.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-text-secondary transition-colors hover:bg-canvas hover:text-brand-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xóa lọc
          </button>
        </div>
      </section>

      {/* Complaints Table */}
      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-soft-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 text-xs">
          <span className="font-bold uppercase tracking-wider text-text-muted">
            Hàng chờ khiếu nại{' '}
            <strong className="ml-1 font-semibold normal-case tracking-normal text-brand-600">
              • Toàn bộ cụm khu vực
            </strong>
          </span>
          <span className="text-[11px] text-text-muted">
            {complaints.length} hồ sơ phù hợp
          </span>
        </div>

        {paginatedComplaints.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Không tìm thấy hồ sơ khiếu nại phù hợp"
              description="Thử thay đổi bộ lọc trạng thái, loại đối tượng hoặc từ khóa tìm kiếm."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-canvas/55 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Mã khiếu nại</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Người khiếu nại</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Đối tượng bị khiếu nại</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Lý do</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Ngày gửi</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Trạng thái</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedComplaints.map((item) => {
                  const statusMeta = ADMIN_COMPLAINT_STATUS_META[item.status];
                  const targetMeta = ADMIN_COMPLAINT_TARGET_META[item.targetType];
                  const reasonBadgeClass =
                    item.reasonTone === 'danger'
                      ? 'border-danger-border bg-danger-soft text-danger'
                      : item.reasonTone === 'warning'
                        ? 'border-warning-border bg-warning-soft text-warning-text'
                        : 'border-border-subtle bg-slate-100 text-text-secondary';

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-canvas/45">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-start gap-2">
                          {item.priority === 'high' &&
                            (item.status === 'pending' || item.status === 'in_review') && (
                              <span
                                title="Mức độ ưu tiên cao"
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-danger"
                              />
                            )}
                          <div>
                            <button
                              type="button"
                              onClick={() => onSelectComplaint(item.id)}
                              className="font-mono text-xs font-bold text-brand-700 hover:underline"
                            >
                              {item.code}
                            </button>
                            <p className="mt-0.5 text-[11px] text-text-muted">
                              {item.contextLabel}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            name={item.complainant.fullName}
                            sizeClassName="h-8 w-8 text-[11px] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-text-primary whitespace-nowrap">
                              {item.complainant.fullName}
                            </p>
                            <p className="text-[11px] text-text-muted whitespace-nowrap">
                              {item.complainant.addressOrCampus}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${targetMeta.badgeClass}`}
                          >
                            {targetMeta.label}
                          </span>
                          <span className="font-semibold text-text-primary whitespace-nowrap">
                            {item.targetName}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-text-muted whitespace-nowrap">
                          {item.targetMeta}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${reasonBadgeClass}`}
                        >
                          {item.reasonCategory}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-medium tabular-nums text-text-primary">
                          {item.submittedDateLabel}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {item.submittedTimeLabel}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant={item.status === 'resolved' || item.status === 'rejected' ? 'outline' : 'primary'}
                          size="sm"
                          onClick={() => onSelectComplaint(item.id)}
                          className="gap-1 whitespace-nowrap px-3 py-1.5 text-[11px]"
                        >
                          Xem chi tiết
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {complaints.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">
              Hiển thị{' '}
              <strong className="font-semibold text-text-primary">
                {startIndex} – {endIndex}
              </strong>{' '}
              trong tổng số{' '}
              <strong className="font-semibold text-text-primary">{complaints.length}</strong>{' '}
              khiếu nại
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-text-muted">
                <span>Xem</span>
                <select
                  value={pageSize}
                  onChange={(event) => onChangePageSize(Number(event.target.value))}
                  aria-label="Số khiếu nại mỗi trang"
                  className="rounded-lg border border-border-subtle bg-white px-2 py-1 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                >
                  {ADMIN_TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size} / trang
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1.5" aria-label="Phân trang khiếu nại">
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
